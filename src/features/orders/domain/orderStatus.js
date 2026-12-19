// Estados del pedido (RF 6b): pendiente, en proceso, enviado y entregado, más cancelado.
export const ESTADOS_PEDIDO = ["pendiente", "en_proceso", "enviado", "entregado", "cancelado"];

export const ETIQUETA_PEDIDO = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  enviado: "Enviado",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

export const COLOR_PEDIDO = {
  pendiente: "warning",
  en_proceso: "info",
  enviado: "primary",
  entregado: "success",
  cancelado: "danger",
};

// Acciones del vendedor sobre cada estado.
export const TRANSICIONES = {
  pendiente: ["en_proceso", "cancelado"],
  en_proceso: ["enviado", "cancelado"],
  enviado: ["entregado"],
  entregado: [],
  cancelado: [],
};

export const ACCION_PEDIDO = {
  en_proceso: "Aceptar y preparar",
  enviado: "Marcar como enviado",
  entregado: "Marcar como entregado",
  cancelado: "Cancelar",
};

export function puedeCambiarEstado(actual, nuevo) {
  return (TRANSICIONES[actual] || []).includes(nuevo);
}

/** El comprador solo puede cancelar mientras el pedido está pendiente. */
export const compradorPuedeCancelar = (pedido) => pedido.estado === "pendiente";

export const PASOS_PEDIDO = ["pendiente", "en_proceso", "enviado", "entregado"];
