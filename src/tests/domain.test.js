import { describe, expect, it } from "vitest";
import { filtrarProductos, parseEtiquetas, validateProduct } from "../features/products/domain/product";
import { armarPedidos, calcularImpuesto, costoEnvio, opcionesEntrega, totalesCompra, validarCarrito } from "../features/orders/domain/checkout";
import { luhn, procesarPagoSimulado, validarPago, vencimientoValido } from "../features/orders/domain/payment";
import { puedeCambiarEstado, compradorPuedeCancelar } from "../features/orders/domain/orderStatus";
import { promedio, puedeResenarEmprendimiento, puedeResenarProducto } from "../features/reviews/domain/review";
import { guardarDireccion, quitarDireccion, validateAddress } from "../features/profile/domain/address";
import { resumenVentas, ventasPorMes } from "../features/seller/domain/sales";
import { correoConfirmacion } from "../features/orders/domain/orderEmail";

const base = { nombre: "Café molido", sku: "ct-1", id_categoria: "cat-cafe", precio: "5200", existencias: "10", descripcion: "", imagenes: ["https://ejemplo.com/a.jpg"], etiquetas: "Altura, altura, Regalo", envio: { retiro: true, domicilio: true, costo_domicilio: "2500" }, activo: true };

describe("RF 2: productos (dominio)", () => {
  it("normaliza SKU, etiquetas y envío", () => {
    const { product, isValid } = validateProduct(base);
    expect(isValid).toBe(true);
    expect(product.sku).toBe("CT-1");
    expect(product.etiquetas).toEqual(["altura", "regalo"]);
    expect(product.envio.costo_domicilio).toBe(2500);
  });

  it("rechaza precio, imágenes y entrega inválidos", () => {
    const { errors } = validateProduct({ ...base, precio: "0", imagenes: ["ftp://x"], envio: { retiro: false, domicilio: false } });
    expect(errors.precio).toBeTruthy();
    expect(errors.imagenes).toBeTruthy();
    expect(errors.envio).toBeTruthy();
  });

  it("limita las etiquetas a 10", () => {
    expect(parseEtiquetas(Array.from({ length: 15 }, (_, i) => `e${i}`))).toHaveLength(10);
  });
});

describe("RF 3: búsqueda y filtros", () => {
  const productos = [
    { id: "a", nombre: "Café molido", descripcion: "", emprendimiento_nombre: "Los Tacares", etiquetas: ["altura"], precio: 5200, existencias: 3, canton: "Grecia", id_categoria: "cat-cafe", calificacion_prom: 5, activo: true, estado_aprobacion: "aprobado", envio: { domicilio: true }, fecha_creacion: "2026-01-02" },
    { id: "b", nombre: "Jabón", descripcion: "avena", emprendimiento_nombre: "Orosi", etiquetas: ["natural"], precio: 2500, existencias: 0, canton: "Paraíso", id_categoria: "cat-cuidado", calificacion_prom: 3, activo: true, estado_aprobacion: "aprobado", envio: { domicilio: false }, fecha_creacion: "2026-01-03" },
    { id: "c", nombre: "Vela", descripcion: "", emprendimiento_nombre: "Orosi", etiquetas: [], precio: 7000, existencias: 5, canton: "Paraíso", id_categoria: "cat-cuidado", activo: true, estado_aprobacion: "pendiente", envio: {}, fecha_creacion: "2026-01-04" },
  ];
  it("busca sin tildes y excluye productos sin aprobar", () => {
    expect(filtrarProductos(productos, { texto: "cafe" }).map((p) => p.id)).toEqual(["a"]);
    expect(filtrarProductos(productos, {}).map((p) => p.id)).not.toContain("c");
  });
  it("combina filtros avanzados", () => {
    expect(filtrarProductos(productos, { canton: "Paraíso" }).map((p) => p.id)).toEqual(["b"]);
    expect(filtrarProductos(productos, { disponibles: "1" }).map((p) => p.id)).toEqual(["a"]);
    expect(filtrarProductos(productos, { calificacion: "4" }).map((p) => p.id)).toEqual(["a"]);
    expect(filtrarProductos(productos, { domicilio: "1", max: 6000 }).map((p) => p.id)).toEqual(["a"]);
    expect(filtrarProductos(productos, { etiqueta: "natural" }).map((p) => p.id)).toEqual(["b"]);
  });
});

describe("RF 4c: impuestos y envío", () => {
  const porId = {
    p1: { id: "p1", nombre: "A", precio: 1000, existencias: 5, activo: true, estado_aprobacion: "aprobado", id_emprendimiento: "e1", id_usuario: "u1", emprendimiento_nombre: "E1", envio: { retiro: true, domicilio: true, costo_domicilio: 2000 } },
    p2: { id: "p2", nombre: "B", precio: 3000, existencias: 5, activo: true, estado_aprobacion: "aprobado", id_emprendimiento: "e1", id_usuario: "u1", emprendimiento_nombre: "E1", envio: { retiro: true, domicilio: true, costo_domicilio: 3000 } },
    p3: { id: "p3", nombre: "C", precio: 500, existencias: 1, activo: true, estado_aprobacion: "aprobado", id_emprendimiento: "e2", id_usuario: "u2", emprendimiento_nombre: "E2", envio: { retiro: true, domicilio: false } },
  };
  const items = [{ id_producto: "p1", cantidad: 2 }, { id_producto: "p2", cantidad: 1 }, { id_producto: "p3", cantidad: 1 }];

  it("calcula IVA del 13 % redondeado", () => {
    expect(calcularImpuesto(5000)).toBe(650);
    expect(calcularImpuesto(1999)).toBe(260);
  });

  it("arma un pedido por emprendimiento con su envío", () => {
    const pedidos = armarPedidos(items, porId, { e1: "domicilio" });
    expect(pedidos).toHaveLength(2);
    const e1 = pedidos.find((p) => p.id_emprendimiento === "e1");
    expect(e1.subtotal).toBe(5000);
    expect(e1.impuesto).toBe(650);
    expect(e1.costo_envio).toBe(3000);
    expect(e1.total).toBe(8650);
    const e2 = pedidos.find((p) => p.id_emprendimiento === "e2");
    expect(e2.opciones).toEqual(["retiro"]);
    expect(e2.costo_envio).toBe(0);
    expect(totalesCompra(pedidos).total).toBe(8650 + 565);
  });

  it("ofrece solo las entregas comunes a todo el grupo", () => {
    expect(opcionesEntrega([porId.p1, porId.p3])).toEqual(["retiro"]);
    expect(costoEnvio([porId.p1, porId.p2], "retiro")).toBe(0);
  });

  it("valida existencias antes de pagar", () => {
    expect(validarCarrito([{ id_producto: "p3", nombre: "C", cantidad: 2 }], porId)[0]).toMatch("Solo quedan 1");
  });
});

describe("RF 5a: pago simulado", () => {
  const hoy = new Date("2026-12-19");
  it("valida la tarjeta con Luhn, vencimiento y CVV", () => {
    expect(luhn("4242 4242 4242 4242")).toBe(true);
    expect(luhn("4242 4242 4242 4241")).toBe(false);
    expect(vencimientoValido("12/26", hoy)).toBe(true);
    expect(vencimientoValido("11/26", hoy)).toBe(false);
    expect(validarPago("tarjeta", { titular: "Ana Mora", numero: "4242424242424242", vencimiento: "01/30", cvv: "12" }, hoy).errores.cvv).toBeTruthy();
  });

  it("aprueba sin guardar el número completo y simula rechazos", () => {
    const pago = procesarPagoSimulado("tarjeta", { titular: "Ana Mora", numero: "4242 4242 4242 4242", vencimiento: "01/30", cvv: "123" });
    expect(pago).toMatchObject({ estado: "aprobado", ultimos4: "4242", marca: "Visa" });
    expect(JSON.stringify(pago)).not.toContain("424242424242");
    expect(() => procesarPagoSimulado("tarjeta", { titular: "Ana Mora", numero: "4000000000000002", vencimiento: "01/30", cvv: "123" })).toThrow("rechazó");
  });

  it("valida PayPal y SINPE Móvil", () => {
    expect(validarPago("paypal", { correo: "ana@demo.cr" }).valido).toBe(true);
    expect(validarPago("sinpe", { telefono: "8888-1234", comprobante: "123" }).errores.comprobante).toBeTruthy();
  });
});

describe("RF 5b: direcciones", () => {
  it("valida y mantiene una sola predeterminada", () => {
    expect(validateAddress({ alias: "C", provincia: "X" }).isValid).toBe(false);
    let lista = guardarDireccion([], { alias: "Casa", predeterminada: false });
    expect(lista[0].predeterminada).toBe(true);
    lista = guardarDireccion(lista, { alias: "Trabajo", predeterminada: true });
    expect(lista.filter((d) => d.predeterminada).map((d) => d.alias)).toEqual(["Trabajo"]);
    lista = quitarDireccion(lista, lista[1].id);
    expect(lista[0].predeterminada).toBe(true);
  });
});

describe("RF 5c: correo de confirmación", () => {
  it("incluye el desglose y la referencia", () => {
    const m = correoConfirmacion({
      comprador: { nombre: "Ana" },
      pedidos: [{ emprendimiento_nombre: "E1", metodo_entrega: "retiro", detalles: [{ cantidad: 1, nombre: "A", subtotal: 1000 }] }],
      pago: { metodo: "paypal", cuenta: "a@b.c", referencia: "SIM-1" },
      totales: { subtotal: 1000, impuesto: 130, costo_envio: 0, total: 1130 },
      idCompra: "MCM-1",
    });
    expect(m.subject).toContain("MCM-1");
    expect(m.html).toContain("IVA (13 %)");
    expect(m.html).toContain("SIM-1");
  });
});

describe("RF 6b: estados del pedido", () => {
  it("sigue pendiente, en proceso, enviado y entregado", () => {
    expect(puedeCambiarEstado("pendiente", "en_proceso")).toBe(true);
    expect(puedeCambiarEstado("en_proceso", "enviado")).toBe(true);
    expect(puedeCambiarEstado("enviado", "entregado")).toBe(true);
    expect(puedeCambiarEstado("pendiente", "entregado")).toBe(false);
    expect(puedeCambiarEstado("enviado", "cancelado")).toBe(false);
    expect(compradorPuedeCancelar({ estado: "en_proceso" })).toBe(false);
  });
});

describe("RF 7: reseñas", () => {
  const pedidos = [{ id_comprador: "u1", estado: "entregado", id_emprendimiento: "e1", productos_ids: ["p1"] }];
  it("solo después de una entrega y una vez", () => {
    expect(puedeResenarProducto({ pedidos, resenas: [], idUsuario: "u1", idProducto: "p1" })).toBe(true);
    expect(puedeResenarProducto({ pedidos, resenas: [{ id_usuario: "u1", id_producto: "p1" }], idUsuario: "u1", idProducto: "p1" })).toBe(false);
    expect(puedeResenarEmprendimiento({ pedidos, resenas: [], idUsuario: "u1", idEmprendimiento: "e1" })).toBe(true);
    expect(puedeResenarEmprendimiento({ pedidos, resenas: [], idUsuario: "u2", idEmprendimiento: "e1" })).toBe(false);
  });
  it("calcula el promedio con un decimal", () => {
    expect(promedio([{ calificacion: 5 }, { calificacion: 4 }, { calificacion: 4 }])).toEqual({ calificacion_prom: 4.3, num_resenas: 3 });
  });
});

describe("RF 8b: informes de ventas", () => {
  const ahora = new Date("2026-12-19T12:00:00Z");
  const pedidos = [
    { fecha: "2026-12-10T10:00:00Z", estado: "entregado", subtotal: 1000, impuesto: 130, detalles: [{ id_producto: "a", nombre: "A", cantidad: 2, subtotal: 1000 }] },
    { fecha: "2026-11-05T10:00:00Z", estado: "entregado", subtotal: 3000, impuesto: 390, detalles: [{ id_producto: "b", nombre: "B", cantidad: 1, subtotal: 3000 }] },
    { fecha: "2026-12-15T10:00:00Z", estado: "cancelado", subtotal: 500, detalles: [] },
    { fecha: "2026-12-18T10:00:00Z", estado: "en_proceso", subtotal: 800, detalles: [] },
  ];
  it("resume el periodo", () => {
    const r = resumenVentas(pedidos, { dias: 30, ahora: ahora.getTime() });
    expect(r.totalVendido).toBe(1000);
    expect(r.pedidosActivos).toBe(1);
    expect(r.tasaCancelacion).toBe(33);
    expect(r.masVendidos[0].id).toBe("a");
  });
  it("agrupa por mes", () => {
    const meses = ventasPorMes(pedidos, 3, ahora);
    expect(meses.map((m) => m.monto)).toEqual([0, 3000, 1000]);
  });
});
