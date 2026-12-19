// Calificaciones y reseñas de productos y de vendedores (RF 7a y 7b).

export function promedio(resenas) {
  if (!resenas.length) return { calificacion_prom: 0, num_resenas: 0 };
  const suma = resenas.reduce((acc, r) => acc + Number(r.calificacion), 0);
  return { calificacion_prom: Math.round((suma / resenas.length) * 10) / 10, num_resenas: resenas.length };
}

export function validarResena({ calificacion, comentario }) {
  const errores = {};
  const c = Number(calificacion);
  if (!Number.isInteger(c) || c < 1 || c > 5) errores.calificacion = "Elija de 1 a 5 estrellas.";
  if (String(comentario ?? "").length > 500) errores.comentario = "El comentario admite hasta 500 caracteres.";
  return { errores, valido: Object.keys(errores).length === 0 };
}

/** Un producto se califica una vez y solo si llegó en un pedido entregado. */
export function puedeResenarProducto({ pedidos, resenas, idUsuario, idProducto }) {
  const comprado = pedidos.some(
    (p) => p.id_comprador === idUsuario && p.estado === "entregado" && (p.productos_ids || []).includes(idProducto),
  );
  return comprado && !resenas.some((r) => r.id_usuario === idUsuario && r.id_producto === idProducto);
}

/** Un vendedor se califica una vez y solo si entregó al menos un pedido al comprador. */
export function puedeResenarEmprendimiento({ pedidos, resenas, idUsuario, idEmprendimiento }) {
  const atendido = pedidos.some(
    (p) => p.id_comprador === idUsuario && p.estado === "entregado" && p.id_emprendimiento === idEmprendimiento,
  );
  return atendido && !resenas.some((r) => r.id_usuario === idUsuario && r.id_emprendimiento === idEmprendimiento);
}

export const nombreCorto = (perfil) => `${perfil?.nombre || "Usuario"} ${(perfil?.apellidos || "").charAt(0)}.`.trim();
