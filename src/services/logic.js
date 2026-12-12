// Reglas de negocio puras, compartidas por el modo demo y el modo Firebase.
import { TRANSICIONES_PEDIDO } from '../lib/constants.js';

const normalizar = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** RF-05: búsqueda por texto y filtros por categoría, cantón y rango de precio. */
export function filtrarProductos(productos, filtros = {}) {
  const { texto, categoria, canton, min, max, orden } = filtros;
  const q = normalizar(texto);
  const minimo = min === '' || min == null ? null : Number(min);
  const maximo = max === '' || max == null ? null : Number(max);

  const lista = productos.filter((p) => {
    if (!p.activo) return false;
    if (q) {
      const campo = normalizar(`${p.nombre} ${p.descripcion} ${p.emprendimiento_nombre}`);
      if (!campo.includes(q)) return false;
    }
    if (categoria && p.id_categoria !== categoria) return false;
    if (canton && p.canton !== canton) return false;
    if (minimo != null && p.precio < minimo) return false;
    if (maximo != null && p.precio > maximo) return false;
    return true;
  });

  const ordenadores = {
    recientes: (a, b) => new Date(b.fecha_publicacion) - new Date(a.fecha_publicacion),
    'precio-asc': (a, b) => a.precio - b.precio,
    'precio-desc': (a, b) => b.precio - a.precio,
    calificacion: (a, b) => (b.calificacion_prom || 0) - (a.calificacion_prom || 0),
  };
  return lista.sort(ordenadores[orden] || ordenadores.recientes);
}

/** Verifica existencias y producto activo antes de confirmar el carrito. */
export function validarCarrito(items, productosPorId) {
  const errores = [];
  for (const item of items) {
    const p = productosPorId[item.id_producto];
    if (!p || !p.activo) {
      errores.push(`"${item.nombre}" ya no está disponible.`);
    } else if (item.cantidad < 1) {
      errores.push(`La cantidad de "${item.nombre}" debe ser al menos 1.`);
    } else if (item.cantidad > p.existencias) {
      errores.push(`Solo quedan ${p.existencias} unidades de "${p.nombre}".`);
    }
  }
  return errores;
}

/** RF-07: un pedido por emprendimiento, con el precio vigente en cada línea. */
export function agruparCarritoPorEmprendimiento(items, productosPorId) {
  const grupos = new Map();
  for (const item of items) {
    const p = productosPorId[item.id_producto];
    if (!grupos.has(p.id_emprendimiento)) {
      grupos.set(p.id_emprendimiento, {
        id_emprendimiento: p.id_emprendimiento,
        emprendimiento_nombre: p.emprendimiento_nombre,
        detalles: [],
        total: 0,
      });
    }
    const g = grupos.get(p.id_emprendimiento);
    const subtotal = p.precio * item.cantidad;
    g.detalles.push({
      id_producto: p.id,
      nombre: p.nombre,
      cantidad: item.cantidad,
      precio_unitario: p.precio,
      subtotal,
    });
    g.total += subtotal;
  }
  return [...grupos.values()];
}

/** RF-08: transiciones de estado válidas. */
export function puedeCambiarEstado(actual, nuevo) {
  return (TRANSICIONES_PEDIDO[actual] || []).includes(nuevo);
}

/** RF-10: solo se califica un producto de un pedido entregado, una vez por usuario. */
export function puedeResenar({ pedidos, resenas, idUsuario, idProducto }) {
  const comprado = pedidos.some(
    (p) =>
      p.id_comprador === idUsuario &&
      p.estado === 'entregado' &&
      p.detalles.some((d) => d.id_producto === idProducto),
  );
  const yaReseno = resenas.some((r) => r.id_usuario === idUsuario && r.id_producto === idProducto);
  return comprado && !yaReseno;
}

export function promedio(resenas) {
  if (!resenas.length) return { calificacion_prom: 0, num_resenas: 0 };
  const suma = resenas.reduce((acc, r) => acc + Number(r.calificacion), 0);
  return {
    calificacion_prom: Math.round((suma / resenas.length) * 10) / 10,
    num_resenas: resenas.length,
  };
}

/** RF-11: resumen de ventas por periodo y productos más vendidos. */
export function resumenVentas(pedidos, { dias } = {}) {
  const desde = dias ? Date.now() - dias * 24 * 60 * 60 * 1000 : 0;
  const enPeriodo = pedidos.filter((p) => new Date(p.fecha).getTime() >= desde);
  const entregados = enPeriodo.filter((p) => p.estado === 'entregado');

  const porEstado = {};
  for (const p of enPeriodo) porEstado[p.estado] = (porEstado[p.estado] || 0) + 1;

  const porProducto = new Map();
  for (const p of entregados) {
    for (const d of p.detalles) {
      const actual = porProducto.get(d.id_producto) || { nombre: d.nombre, unidades: 0, monto: 0 };
      actual.unidades += d.cantidad;
      actual.monto += d.subtotal;
      porProducto.set(d.id_producto, actual);
    }
  }

  return {
    totalVendido: entregados.reduce((acc, p) => acc + p.total, 0),
    pedidosEntregados: entregados.length,
    pedidosPeriodo: enPeriodo.length,
    ticketPromedio: entregados.length
      ? Math.round(entregados.reduce((acc, p) => acc + p.total, 0) / entregados.length)
      : 0,
    porEstado,
    masVendidos: [...porProducto.entries()]
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => b.unidades - a.unidades)
      .slice(0, 5),
  };
}
