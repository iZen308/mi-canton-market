// Informes de ventas y estadísticas del vendedor (RF 8b).
import { toMillis } from "../../../lib/format";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function resumenVentas(pedidos, { dias, ahora = Date.now() } = {}) {
  const desde = dias ? ahora - dias * 864e5 : 0;
  const enPeriodo = pedidos.filter((p) => toMillis(p.fecha) >= desde);
  const vendidos = enPeriodo.filter((p) => p.estado === "entregado");
  const activos = enPeriodo.filter((p) => ["pendiente", "en_proceso", "enviado"].includes(p.estado));

  const porEstado = {};
  for (const p of enPeriodo) porEstado[p.estado] = (porEstado[p.estado] || 0) + 1;

  const porProducto = new Map();
  for (const p of vendidos) {
    for (const d of p.detalles || []) {
      const actual = porProducto.get(d.id_producto) || { nombre: d.nombre, unidades: 0, monto: 0 };
      actual.unidades += d.cantidad;
      actual.monto += d.subtotal;
      porProducto.set(d.id_producto, actual);
    }
  }

  const totalVendido = vendidos.reduce((a, p) => a + p.subtotal, 0);
  const cancelados = porEstado.cancelado || 0;

  return {
    totalVendido,
    impuestos: vendidos.reduce((a, p) => a + (p.impuesto || 0), 0),
    pedidosEntregados: vendidos.length,
    pedidosActivos: activos.length,
    pedidosPeriodo: enPeriodo.length,
    ticketPromedio: vendidos.length ? Math.round(totalVendido / vendidos.length) : 0,
    tasaCancelacion: enPeriodo.length ? Math.round((cancelados / enPeriodo.length) * 100) : 0,
    unidades: [...porProducto.values()].reduce((a, v) => a + v.unidades, 0),
    porEstado,
    masVendidos: [...porProducto.entries()]
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => b.unidades - a.unidades)
      .slice(0, 5),
  };
}

/** Ventas entregadas de los últimos `n` meses, para el gráfico de barras. */
export function ventasPorMes(pedidos, n = 6, ahora = new Date()) {
  const meses = [];
  for (let i = n - 1; i >= 0; i--) {
    const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    meses.push({ clave: `${fecha.getFullYear()}-${fecha.getMonth()}`, etiqueta: `${MESES[fecha.getMonth()]} ${String(fecha.getFullYear()).slice(2)}`, monto: 0, pedidos: 0 });
  }
  for (const p of pedidos.filter((x) => x.estado === "entregado")) {
    const f = new Date(toMillis(p.fecha));
    const mes = meses.find((m) => m.clave === `${f.getFullYear()}-${f.getMonth()}`);
    if (mes) {
      mes.monto += p.subtotal;
      mes.pedidos += 1;
    }
  }
  return meses;
}
