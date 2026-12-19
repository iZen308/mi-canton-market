import { isValidImageUrl } from "../../products/domain/product";

export const emptyBusiness = { nombre: "", descripcion: "", telefono_contacto: "", correo_contacto: "", id_ubicacion: "", logo_url: "" };

export function validateBusiness(input) {
  const b = {
    nombre: String(input.nombre ?? "").trim(),
    descripcion: String(input.descripcion ?? "").trim(),
    telefono_contacto: String(input.telefono_contacto ?? "").trim(),
    correo_contacto: String(input.correo_contacto ?? "").trim().toLowerCase(),
    id_ubicacion: String(input.id_ubicacion ?? ""),
    logo_url: String(input.logo_url ?? "").trim(),
  };
  const errors = {};
  if (b.nombre.length < 2 || b.nombre.length > 80) errors.nombre = "Use entre 2 y 80 caracteres.";
  if (b.descripcion.length > 500) errors.descripcion = "La descripción admite hasta 500 caracteres.";
  if (b.telefono_contacto.replace(/\D/g, "").length !== 8) errors.telefono_contacto = "El teléfono debe tener 8 dígitos.";
  if (b.correo_contacto && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.correo_contacto)) errors.correo_contacto = "Correo no válido.";
  if (!b.id_ubicacion) errors.id_ubicacion = "Elija la ubicación del negocio.";
  if (b.logo_url && !isValidImageUrl(b.logo_url)) errors.logo_url = "Use un URL que inicie con http:// o https://.";
  return { business: b, errors, isValid: Object.keys(errors).length === 0 };
}
