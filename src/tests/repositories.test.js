// Pruebas de integración de los repositorios contra el respaldo local de Firestore (modo demo).
import { beforeEach, describe, expect, it } from "vitest";
import { resetLocalFirestore } from "../lib/local/localFirestore";
import { resetLocalAuth } from "../lib/local/localAuth";
import { collection, doc, getDocs, onSnapshot, query, where, orderBy, writeBatch, increment } from "../lib/firestore";
import { db, MODO } from "../lib/firebase";
import { orderRepository } from "../features/orders/repository/orderRepository";
import { productRepository } from "../features/products/repository/productRepository";
import { reviewRepository } from "../features/reviews/repository/reviewRepository";
import { businessRepository } from "../features/businesses/repository/businessRepository";
import { userRepository } from "../features/users/repository/userRepository";
import { armarPedidos } from "../features/orders/domain/checkout";
import { procesarPagoSimulado } from "../features/orders/domain/payment";
import { login, register, logout } from "../services/authService";

const esperar = (fn) =>
  new Promise((resolve) => {
    const cancelar = fn((data) => {
      cancelar();
      resolve(data);
    });
  });

beforeEach(async () => {
  localStorage.clear();
  sessionStorage.clear();
  resetLocalFirestore();
  resetLocalAuth();
});

describe("respaldo local de Firestore", () => {
  it("se usa en modo demo", () => expect(MODO).toBe("demo"));

  it("consulta con where y orderBy, y notifica cambios en tiempo real", async () => {
    const q = query(collection(db, "productos"), where("id_usuario", "==", "usr-emp1"), orderBy("precio", "desc"));
    const lista = (await getDocs(q)).docs.map((d) => d.data().precio);
    expect(lista).toEqual([...lista].sort((a, b) => b - a));

    const avisos = [];
    const cancelar = onSnapshot(q, (snap) => avisos.push(snap.size));
    await new Promise((r) => setTimeout(r, 5));
    const lote = writeBatch(db);
    lote.update(doc(db, "productos", "prd-pan"), { existencias: increment(-1) });
    await lote.commit();
    await new Promise((r) => setTimeout(r, 5));
    cancelar();
    expect(avisos.length).toBeGreaterThanOrEqual(2);
  });

  it("un lote es atómico: si una operación falla no se aplica ninguna", async () => {
    const lote = writeBatch(db);
    lote.update(doc(db, "productos", "prd-pan"), { existencias: 0 });
    lote.update(doc(db, "productos", "no-existe"), { existencias: 0 });
    await expect(lote.commit()).rejects.toThrow();
    expect((await productRepository.get("prd-pan")).existencias).toBe(30);
  });
});

describe("RF 1: registro y autenticación", () => {
  it("registra un vendedor con perfil en Firestore", async () => {
    const user = await register({ nombre: "Eva", apellidos: "Soto", email: "eva@test.cr", telefono: "88887777", password: "secreto1", tipo_cuenta: "vendedor" });
    const perfil = await userRepository.get(user.uid);
    expect(perfil).toMatchObject({ nombre: "Eva", tipo_cuenta: "vendedor", rol: "comprador", estado: "activo" });
  });

  it("bloquea cuentas suspendidas", async () => {
    await userRepository.setEstado("usr-comp2", "suspendido");
    await expect(login("daniela@demo.cr", "demo1234")).rejects.toThrow("suspendida");
  });
});

describe("RF 5 y 6: compra, estados y chat", () => {
  it("crea los pedidos, descuenta existencias y envía la confirmación", async () => {
    await login("comprador@demo.cr", "demo1234");
    const comprador = await userRepository.get("usr-comp1");
    const productos = Object.fromEntries((await getDocs(collection(db, "productos"))).docs.map((d) => [d.id, { id: d.id, ...d.data() }]));
    const pedidos = armarPedidos([{ id_producto: "prd-cajeta", cantidad: 2 }, { id_producto: "prd-cafe-molido", cantidad: 1 }], productos, { "emp-cafe": "domicilio" });
    const pago = procesarPagoSimulado("tarjeta", { titular: "Carlos", numero: "4242424242424242", vencimiento: "01/30", cvv: "123" });

    const r = await orderRepository.createCheckout({ comprador, pedidos, pago, direccion: comprador.direcciones[0], correosVendedores: { "emp-dulce": { correo: "emprendedor@demo.cr" } } });

    expect(r.pedidos).toHaveLength(2);
    expect((await productRepository.get("prd-cajeta")).existencias).toBe(23);
    const correos = (await getDocs(query(collection(db, "mail"), where("id_usuario", "==", "usr-comp1")))).docs.map((d) => d.data());
    expect(correos[0].message.subject).toContain(r.idCompra);
    const aviso = (await getDocs(query(collection(db, "mail"), where("id_usuario", "==", "usr-emp1")))).docs;
    expect(aviso).toHaveLength(1);

    const misPedidos = await esperar((ok) => orderRepository.subscribeByBuyer("usr-comp1", ok));
    const nuevo = misPedidos.find((p) => p.id === r.pedidos[0].id);
    expect(nuevo.detalles.length).toBeGreaterThan(0);
    expect(nuevo.pago.ultimos4).toBe("4242");
  });

  it("avanza los estados y al cancelar repone existencias", async () => {
    const [pedido] = (await esperar((ok) => orderRepository.subscribeBySeller("usr-emp1", ok))).filter((p) => p.id === "ped-4");
    await orderRepository.updateStatus(pedido, "en_proceso");
    await expect(orderRepository.updateStatus({ ...pedido, estado: "en_proceso" }, "entregado")).rejects.toThrow();
    await orderRepository.updateStatus({ ...pedido, estado: "en_proceso" }, "cancelado");
    expect((await productRepository.get("prd-pan")).existencias).toBe(32);
  });

  it("envía mensajes entre comprador y vendedor", async () => {
    const vendedora = await userRepository.get("usr-emp1");
    await orderRepository.sendMessage("ped-4", { autor: vendedora, rol: "vendedor", texto: "Su pedido está listo." });
    const mensajes = await esperar((ok) => orderRepository.subscribeMessages("ped-4", ok));
    expect(mensajes.at(-1)).toMatchObject({ texto: "Su pedido está listo.", rol: "vendedor" });
    await expect(orderRepository.sendMessage("ped-4", { autor: vendedora, rol: "vendedor", texto: "  " })).rejects.toThrow();
  });
});

describe("RF 7 y 8c: reseñas y aprobaciones", () => {
  it("una reseña de vendedor actualiza su promedio", async () => {
    const comprador = await userRepository.get("usr-comp1");
    await reviewRepository.createForBusiness(comprador, "emp-manos", { calificacion: 4, comentario: "Bien" });
    expect((await businessRepository.get("emp-manos"))).toMatchObject({ calificacion_prom: 4, num_resenas: 1 });
  });

  it("los productos nuevos quedan pendientes y el admin los aprueba", async () => {
    const negocio = await businessRepository.get("emp-dulce");
    const ref = await productRepository.create("usr-emp1", negocio, { nombre: "Galletas", sku: "G1", precio: 1000, existencias: 5, imagenes: [], etiquetas: [], envio: { retiro: true }, activo: true, id_categoria: "cat-alimentos" });
    expect((await productRepository.get(ref.id)).estado_aprobacion).toBe("pendiente");
    await productRepository.setAprobacion(ref.id, "aprobado");
    expect((await productRepository.get(ref.id)).estado_aprobacion).toBe("aprobado");
  });

  it("al aprobar un vendedor su cuenta pasa a emprendedor", async () => {
    const negocio = await businessRepository.get("emp-tecno");
    await businessRepository.setEstado(negocio, "aprobado", await userRepository.get("usr-comp2"));
    expect((await userRepository.get("usr-comp2")).rol).toBe("emprendedor");
    await logout();
  });
});
