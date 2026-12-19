// Cálculo del checkout (RF 4b y 4c): un pedido por emprendimiento, IVA y costo de envío.

export const TASA_IVA = 0.13;

export const METODOS_ENTREGA = {
  retiro: "Retiro en el local",
  domicilio: "Envío a domicilio",
};

/** Opciones de entrega que ofrecen TODOS los productos de un grupo. */
export function opcionesEntrega(items) {
  const opciones = [];
  if (items.every((i) => i.envio?.retiro !== false)) opciones.push("retiro");
  if (items.every((i) => i.envio?.domicilio)) opciones.push("domicilio");
  return opciones;
}

/** Costo de envío del grupo: el mayor costo a domicilio entre sus productos. */
export function costoEnvio(items, metodo) {
  if (metodo !== "domicilio") return 0;
  return Math.max(0, ...items.map((i) => Number(i.envio?.costo_domicilio) || 0));
}

export const calcularImpuesto = (subtotal) => Math.round(subtotal * TASA_IVA);

/** Verifica existencias y estado de los productos antes de pagar. */
export function validarCarrito(items, productosPorId) {
  const errores = [];
  for (const item of items) {
    const p = productosPorId[item.id_producto];
    if (!p || !p.activo || p.estado_aprobacion !== "aprobado") errores.push(`"${item.nombre}" ya no está disponible.`);
    else if (item.cantidad < 1) errores.push(`La cantidad de "${item.nombre}" debe ser al menos 1.`);
    else if (item.cantidad > p.existencias) errores.push(`Solo quedan ${p.existencias} unidades de "${p.nombre}".`);
  }
  return errores;
}

/**
 * Agrupa el carrito por emprendimiento y calcula cada pedido.
 * `entregas` indica el método elegido por emprendimiento: { [id_emprendimiento]: "retiro" | "domicilio" }.
 */
export function armarPedidos(items, productosPorId, entregas = {}) {
  const grupos = new Map();
  for (const item of items) {
    const p = productosPorId[item.id_producto];
    if (!grupos.has(p.id_emprendimiento)) {
      grupos.set(p.id_emprendimiento, {
        id_emprendimiento: p.id_emprendimiento,
        id_duenio: p.id_usuario,
        emprendimiento_nombre: p.emprendimiento_nombre,
        items: [],
      });
    }
    grupos.get(p.id_emprendimiento).items.push({ ...p, cantidad: item.cantidad });
  }

  return [...grupos.values()].map((g) => {
    const opciones = opcionesEntrega(g.items);
    const metodo = opciones.includes(entregas[g.id_emprendimiento]) ? entregas[g.id_emprendimiento] : opciones[0] || "retiro";
    const detalles = g.items.map((i) => ({
      id_producto: i.id,
      nombre: i.nombre,
      sku: i.sku || "",
      imagen: i.imagenes?.[0] || "",
      cantidad: i.cantidad,
      precio_unitario: i.precio,
      subtotal: i.precio * i.cantidad,
    }));
    const subtotal = detalles.reduce((a, d) => a + d.subtotal, 0);
    const impuesto = calcularImpuesto(subtotal);
    const costo_envio = costoEnvio(g.items, metodo);
    return {
      id_emprendimiento: g.id_emprendimiento,
      id_duenio: g.id_duenio,
      emprendimiento_nombre: g.emprendimiento_nombre,
      opciones,
      metodo_entrega: metodo,
      detalles,
      subtotal,
      impuesto,
      costo_envio,
      total: subtotal + impuesto + costo_envio,
    };
  });
}

export function totalesCompra(pedidos) {
  const suma = (campo) => pedidos.reduce((a, p) => a + p[campo], 0);
  return { subtotal: suma("subtotal"), impuesto: suma("impuesto"), costo_envio: suma("costo_envio"), total: suma("total") };
}

export const requiereDireccion = (pedidos) => pedidos.some((p) => p.metodo_entrega === "domicilio");
