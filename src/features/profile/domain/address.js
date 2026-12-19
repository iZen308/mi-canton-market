// Libreta de direcciones de envío del comprador (RF 5b).
export const emptyAddress = { alias: "", provincia: "", canton: "", distrito: "", senas: "", telefono: "", predeterminada: false };

export const PROVINCIAS = ["San José", "Alajuela", "Cartago", "Heredia", "Guanacaste", "Puntarenas", "Limón"];

export function validateAddress(input) {
  const a = {
    alias: String(input.alias ?? "").trim(),
    provincia: String(input.provincia ?? "").trim(),
    canton: String(input.canton ?? "").trim(),
    distrito: String(input.distrito ?? "").trim(),
    senas: String(input.senas ?? "").trim(),
    telefono: String(input.telefono ?? "").trim(),
    predeterminada: Boolean(input.predeterminada),
  };
  const errors = {};
  if (a.alias.length < 2) errors.alias = "Ponga un nombre corto, por ejemplo Casa o Trabajo.";
  if (!PROVINCIAS.includes(a.provincia)) errors.provincia = "Elija la provincia.";
  if (a.canton.length < 2) errors.canton = "Escriba el cantón.";
  if (a.distrito.length < 2) errors.distrito = "Escriba el distrito.";
  if (a.senas.length < 10) errors.senas = "Describa las señas con al menos 10 caracteres.";
  if (a.telefono.replace(/\D/g, "").length !== 8) errors.telefono = "El teléfono debe tener 8 dígitos.";
  return { address: a, errors, isValid: Object.keys(errors).length === 0 };
}

/** Agrega o reemplaza una dirección y mantiene una sola como predeterminada. */
export function guardarDireccion(direcciones, direccion) {
  const id = direccion.id || `dir-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const nueva = { ...direccion, id };
  let lista = direcciones.some((d) => d.id === id) ? direcciones.map((d) => (d.id === id ? nueva : d)) : [...direcciones, nueva];
  if (nueva.predeterminada || lista.length === 1) lista = lista.map((d) => ({ ...d, predeterminada: d.id === id }));
  return lista;
}

export function quitarDireccion(direcciones, id) {
  const lista = direcciones.filter((d) => d.id !== id);
  if (lista.length && !lista.some((d) => d.predeterminada)) lista[0] = { ...lista[0], predeterminada: true };
  return lista;
}

export const direccionTexto = (d) => (d ? `${d.senas}, ${d.distrito}, ${d.canton}, ${d.provincia}` : "");
