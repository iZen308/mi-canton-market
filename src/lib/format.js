const crc = new Intl.NumberFormat("es-CR", { style: "currency", currency: "CRC", maximumFractionDigits: 0 });

export const formatCRC = (valor) => crc.format(Number(valor) || 0);

/** Acepta Timestamp de Firestore, Date, texto ISO o null (escritura pendiente). */
export function toDate(valor) {
  if (!valor) return null;
  if (typeof valor.toDate === "function") return valor.toDate();
  const fecha = valor instanceof Date ? valor : new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

export const toMillis = (valor) => toDate(valor)?.getTime() ?? Date.now();

export function formatFecha(valor) {
  const fecha = toDate(valor);
  return fecha ? fecha.toLocaleDateString("es-CR", { day: "numeric", month: "short", year: "numeric" }) : "";
}

export function formatFechaHora(valor) {
  const fecha = toDate(valor);
  return fecha
    ? fecha.toLocaleString("es-CR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "ahora";
}

export const normalizarTexto = (s) =>
  String(s || "")
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
