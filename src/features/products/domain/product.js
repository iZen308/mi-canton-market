import { normalizarTexto } from "../../../lib/format";

export const emptyProduct = {
  nombre: "",
  sku: "",
  id_categoria: "",
  precio: "",
  existencias: "",
  descripcion: "",
  imagenes: [""],
  etiquetas: "",
  envio: { retiro: true, domicilio: true, costo_domicilio: "2000" },
  activo: true,
};

/** Etiquetas escritas como texto separado por comas → lista sin repetidos, en minúscula. */
export function parseEtiquetas(valor) {
  const lista = Array.isArray(valor) ? valor : String(valor ?? "").split(",");
  return [...new Set(lista.map((e) => String(e).trim().toLocaleLowerCase("es")).filter(Boolean))].slice(0, 10);
}

export function normalizeProduct(input) {
  return {
    nombre: String(input.nombre ?? "").trim(),
    sku: String(input.sku ?? "").trim().toUpperCase(),
    id_categoria: String(input.id_categoria ?? ""),
    precio: Number(input.precio),
    existencias: Number(input.existencias),
    descripcion: String(input.descripcion ?? "").trim(),
    imagenes: (input.imagenes || []).map((u) => String(u ?? "").trim()).filter(Boolean),
    etiquetas: parseEtiquetas(input.etiquetas),
    envio: {
      retiro: Boolean(input.envio?.retiro),
      domicilio: Boolean(input.envio?.domicilio),
      costo_domicilio: input.envio?.domicilio ? Number(input.envio?.costo_domicilio) : 0,
    },
    activo: Boolean(input.activo),
  };
}

export function isValidImageUrl(value) {
  if (String(value).startsWith("data:image/")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** Validación del producto en el dominio, igual que en el lab-05 (RF 2a a 2d). */
export function validateProduct(input) {
  const product = normalizeProduct(input);
  const errors = {};

  if (product.nombre.length < 2 || product.nombre.length > 120) errors.nombre = "Use entre 2 y 120 caracteres.";
  if (!product.sku || product.sku.length > 30) errors.sku = "El SKU es obligatorio y admite hasta 30 caracteres.";
  if (!product.id_categoria) errors.id_categoria = "Elija una categoría.";
  if (!Number.isFinite(product.precio) || product.precio <= 0) errors.precio = "Ingrese un precio mayor que 0.";
  if (!Number.isInteger(product.existencias) || product.existencias < 0) errors.existencias = "Ingrese un entero mayor o igual a 0.";
  if (product.descripcion.length > 500) errors.descripcion = "La descripción admite hasta 500 caracteres.";
  if (product.imagenes.length > 5) errors.imagenes = "Agregue como máximo 5 imágenes.";
  else if (product.imagenes.some((u) => u.length > 2048 || !isValidImageUrl(u))) errors.imagenes = "Cada imagen debe ser un URL válido que inicie con http:// o https://.";
  if (!product.envio.retiro && !product.envio.domicilio) errors.envio = "Elija al menos una opción de entrega.";
  else if (product.envio.domicilio && (!Number.isFinite(product.envio.costo_domicilio) || product.envio.costo_domicilio < 0)) errors.envio = "Indique el costo de envío a domicilio (0 o más).";

  return { product, errors, isValid: Object.keys(errors).length === 0 };
}

/** Convierte un producto guardado al formato del formulario. */
export function productToForm(p) {
  return {
    ...emptyProduct,
    ...p,
    precio: String(p.precio ?? ""),
    existencias: String(p.existencias ?? ""),
    imagenes: p.imagenes?.length ? [...p.imagenes] : [""],
    etiquetas: (p.etiquetas || []).join(", "),
    envio: {
      retiro: p.envio?.retiro ?? true,
      domicilio: p.envio?.domicilio ?? false,
      costo_domicilio: String(p.envio?.costo_domicilio ?? 0),
    },
  };
}

/** Búsqueda y filtros avanzados del catálogo (RF 3a y 3b). */
export function filtrarProductos(productos, filtros = {}) {
  const { texto, categoria, canton, min, max, etiqueta, calificacion, disponibles, domicilio, orden } = filtros;
  const q = normalizarTexto(texto);
  const minimo = min === "" || min == null ? null : Number(min);
  const maximo = max === "" || max == null ? null : Number(max);
  const estrellas = calificacion ? Number(calificacion) : 0;

  const lista = productos.filter((p) => {
    if (!p.activo || p.estado_aprobacion !== "aprobado") return false;
    if (q) {
      const campo = normalizarTexto(`${p.nombre} ${p.descripcion} ${p.emprendimiento_nombre} ${(p.etiquetas || []).join(" ")} ${p.sku}`);
      if (!q.split(/\s+/).every((palabra) => campo.includes(palabra))) return false;
    }
    if (categoria && p.id_categoria !== categoria) return false;
    if (canton && p.canton !== canton) return false;
    if (etiqueta && !(p.etiquetas || []).includes(etiqueta)) return false;
    if (minimo != null && p.precio < minimo) return false;
    if (maximo != null && p.precio > maximo) return false;
    if (estrellas && (p.calificacion_prom || 0) < estrellas) return false;
    if (disponibles && p.existencias < 1) return false;
    if (domicilio && !p.envio?.domicilio) return false;
    return true;
  });

  const ordenadores = {
    recientes: (a, b) => String(b.fecha_creacion).localeCompare(String(a.fecha_creacion)),
    "precio-asc": (a, b) => a.precio - b.precio,
    "precio-desc": (a, b) => b.precio - a.precio,
    calificacion: (a, b) => (b.calificacion_prom || 0) - (a.calificacion_prom || 0),
    nombre: (a, b) => a.nombre.localeCompare(b.nombre),
  };
  return lista.sort(ordenadores[orden] || ordenadores.recientes);
}

export const portada = (p) => p?.imagenes?.[0] || "";
