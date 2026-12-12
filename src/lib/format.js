const crc = new Intl.NumberFormat('es-CR', {
  style: 'currency',
  currency: 'CRC',
  maximumFractionDigits: 0,
});

export function formatCRC(valor) {
  return crc.format(Number(valor) || 0);
}

export function formatFecha(valor) {
  if (!valor) return '';
  const fecha = valor instanceof Date ? valor : new Date(valor);
  return fecha.toLocaleDateString('es-CR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatFechaHora(valor) {
  if (!valor) return '';
  const fecha = valor instanceof Date ? valor : new Date(valor);
  return fecha.toLocaleString('es-CR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
