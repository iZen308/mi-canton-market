import { db } from "../../../lib/firebase";
import {
  addDoc, arrayUnion, collection, doc, getDocs, increment, onSnapshot, orderBy, query, serverTimestamp, toList, where, writeBatch,
} from "../../../lib/firestore";
import { correoConfirmacion, correoNuevoPedido } from "../domain/orderEmail";
import { puedeCambiarEstado } from "../domain/orderStatus";
import { totalesCompra } from "../domain/checkout";

const pedidosRef = () => collection(db, "pedidos");
const ahoraIso = () => new Date().toISOString();

// Los detalles de un pedido no cambian: se leen una vez y se guardan en memoria.
const cacheDetalles = new Map();

async function conDetalles(pedidos) {
  return Promise.all(
    pedidos.map(async (p) => {
      if (!cacheDetalles.has(p.id)) {
        const snap = await getDocs(collection(db, "pedidos", p.id, "detalles"));
        cacheDetalles.set(p.id, toList(snap));
      }
      return { ...p, detalles: cacheDetalles.get(p.id) };
    }),
  );
}

const ordenarRecientes = (lista) => lista.sort((a, b) => String(b.fecha_iso || "").localeCompare(String(a.fecha_iso || "")));

function suscribirPedidos(consulta, onData, onError) {
  let vigente = true;
  const cancelar = onSnapshot(
    consulta,
    async (snap) => {
      try {
        const pedidos = await conDetalles(toList(snap));
        if (vigente) onData(ordenarRecientes(pedidos));
      } catch (error) {
        onError?.(error);
      }
    },
    onError,
  );
  return () => {
    vigente = false;
    cancelar();
  };
}

export const orderRepository = {
  /**
   * Registra la compra completa en un solo lote atómico (RF 5): un pedido por emprendimiento
   * con sus detalles, el descuento de existencias y los correos de confirmación (RF 5c).
   */
  async createCheckout({ comprador, pedidos, pago, direccion, nota, correosVendedores = {} }) {
    const lote = writeBatch(db);
    const idCompra = `MCM-${Date.now().toString(36).toUpperCase()}`;
    const creados = [];

    for (const p of pedidos) {
      const ref = doc(pedidosRef());
      const pedido = {
        id_compra: idCompra,
        id_comprador: comprador.id,
        comprador_nombre: `${comprador.nombre} ${comprador.apellidos}`.trim(),
        comprador_correo: comprador.correo,
        comprador_telefono: comprador.telefono || "",
        id_emprendimiento: p.id_emprendimiento,
        id_duenio: p.id_duenio,
        emprendimiento_nombre: p.emprendimiento_nombre,
        fecha: serverTimestamp(),
        fecha_iso: ahoraIso(),
        fecha_actualizacion: serverTimestamp(),
        estado: "pendiente",
        historial: [{ estado: "pendiente", fecha: ahoraIso() }],
        metodo_entrega: p.metodo_entrega,
        direccion: p.metodo_entrega === "domicilio" ? direccion : null,
        nota: nota || "",
        subtotal: p.subtotal,
        impuesto: p.impuesto,
        costo_envio: p.costo_envio,
        total: p.total,
        pago,
        productos_ids: p.detalles.map((d) => d.id_producto),
      };
      lote.set(ref, pedido);
      for (const d of p.detalles) {
        lote.set(doc(db, "pedidos", ref.id, "detalles", d.id_producto), d);
        lote.update(doc(db, "productos", d.id_producto), { existencias: increment(-d.cantidad) });
      }
      const destino = correosVendedores[p.id_emprendimiento];
      if (destino?.correo) {
        lote.set(doc(collection(db, "mail")), {
          to: destino.correo,
          id_usuario: p.id_duenio,
          id_remitente: comprador.id,
          fecha: serverTimestamp(),
          fecha_iso: ahoraIso(),
          message: correoNuevoPedido({ pedido: { ...pedido, ...p }, comprador }),
        });
      }
      creados.push({ id: ref.id, ...pedido, detalles: p.detalles });
    }

    const totales = totalesCompra(pedidos);
    lote.set(doc(collection(db, "mail")), {
      to: comprador.correo,
      id_usuario: comprador.id,
      id_remitente: comprador.id,
      id_compra: idCompra,
      fecha: serverTimestamp(),
      fecha_iso: ahoraIso(),
      message: correoConfirmacion({ comprador, pedidos: pedidos.map((p) => ({ ...p, direccion: p.metodo_entrega === "domicilio" ? direccion : null })), pago, totales, idCompra }),
    });

    await lote.commit();
    return { idCompra, pedidos: creados, totales };
  },

  /** Historial del comprador (RF 6a). */
  subscribeByBuyer(uid, onData, onError) {
    return suscribirPedidos(query(pedidosRef(), where("id_comprador", "==", uid)), onData, onError);
  },

  /** Pedidos recibidos por el vendedor (RF 8a). */
  subscribeBySeller(uid, onData, onError) {
    return suscribirPedidos(query(pedidosRef(), where("id_duenio", "==", uid)), onData, onError);
  },

  subscribeAll(onData, onError) {
    return suscribirPedidos(pedidosRef(), onData, onError);
  },

  /** Cambia el estado (RF 6b) y, si se cancela, repone las existencias. */
  async updateStatus(pedido, estado) {
    if (!puedeCambiarEstado(pedido.estado, estado)) throw new Error("Ese cambio de estado no está permitido.");
    const lote = writeBatch(db);
    lote.update(doc(db, "pedidos", pedido.id), {
      estado,
      fecha_actualizacion: serverTimestamp(),
      historial: arrayUnion({ estado, fecha: ahoraIso() }),
    });
    if (estado === "cancelado") {
      for (const d of pedido.detalles || []) lote.update(doc(db, "productos", d.id_producto), { existencias: increment(d.cantidad) });
    }
    await lote.commit();
  },

  /** Chat del pedido entre comprador y vendedor (RF 6c), en tiempo real. */
  subscribeMessages(idPedido, onData, onError) {
    const mensajes = query(collection(db, "pedidos", idPedido, "mensajes"), orderBy("fecha_iso", "asc"));
    return onSnapshot(mensajes, (snap) => onData(toList(snap)), onError);
  },

  async sendMessage(idPedido, { autor, rol, texto }) {
    const limpio = String(texto || "").trim();
    if (!limpio) throw new Error("Escriba un mensaje.");
    if (limpio.length > 500) throw new Error("El mensaje admite hasta 500 caracteres.");
    return addDoc(collection(db, "pedidos", idPedido, "mensajes"), {
      id_autor: autor.id,
      autor_nombre: `${autor.nombre} ${autor.apellidos}`.trim(),
      rol,
      texto: limpio,
      fecha: serverTimestamp(),
      fecha_iso: ahoraIso(),
    });
  },
};
