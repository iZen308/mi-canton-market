export const ROLES = {
  COMPRADOR: 'comprador',
  EMPRENDEDOR: 'emprendedor',
  ADMIN: 'administrador',
};

export const ESTADOS_PEDIDO = ['pendiente', 'confirmado', 'entregado', 'cancelado'];

// Transiciones permitidas para el emprendedor (RF-08)
export const TRANSICIONES_PEDIDO = {
  pendiente: ['confirmado', 'cancelado'],
  confirmado: ['entregado', 'cancelado'],
  entregado: [],
  cancelado: [],
};

export const ESTADOS_EMPRENDIMIENTO = ['pendiente', 'aprobado', 'rechazado'];

export const METODOS_ENTREGA = [
  { valor: 'retiro', etiqueta: 'Retiro en el local' },
  { valor: 'domicilio', etiqueta: 'Entrega a domicilio' },
];

export const ETIQUETA_ESTADO = {
  pendiente: 'Pendiente',
  confirmado: 'Confirmado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  aprobado: 'Aprobado',
  rechazado: 'Rechazado',
  activo: 'Activo',
  suspendido: 'Suspendido',
};
