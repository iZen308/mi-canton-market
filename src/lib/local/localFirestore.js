// Respaldo local de Cloud Firestore para el modo demo.
// Implementa el subconjunto del SDK que usan los repositorios (colecciones, subcolecciones,
// consultas con where/orderBy/limit, lotes, incrementos y suscripciones en tiempo real)
// y guarda los datos en localStorage. Entre pestañas del mismo navegador también se
// sincroniza, lo que permite probar el chat con el comprador y el vendedor a la vez.
import { crearSemilla } from "./seed";

const CLAVE = "mcm_demo_firestore_v2";

export const localDb = { kind: "local-db" };

let store = null;

function cargar() {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) return JSON.parse(crudo);
  } catch {
    /* se reconstruye abajo */
  }
  const semilla = crearSemilla().firestore;
  localStorage.setItem(CLAVE, JSON.stringify(semilla));
  return semilla;
}

const getStore = () => (store ||= cargar());
const persistir = () => localStorage.setItem(CLAVE, JSON.stringify(getStore()));
const clonar = (valor) => (valor === undefined ? undefined : JSON.parse(JSON.stringify(valor)));
const autoId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-6);

/** Borra los datos locales y vuelve a cargar los de ejemplo. */
export function resetLocalFirestore() {
  localStorage.removeItem(CLAVE);
  store = null;
  notificarTodo();
}

/* ---------------- Referencias ---------------- */

const unir = (partes) => partes.flatMap((p) => String(p).split("/")).filter(Boolean);

export function collection(base, ...segmentos) {
  const prefijo = base?.kind === "doc" ? base.path.split("/") : [];
  return { kind: "collection", path: unir([...prefijo, ...segmentos]).join("/") };
}

export function doc(base, ...segmentos) {
  if (base?.kind === "collection") {
    const id = segmentos.length ? unir(segmentos).join("/") : autoId();
    return crearDocRef(`${base.path}/${id}`);
  }
  const prefijo = base?.kind === "doc" ? base.path.split("/") : [];
  return crearDocRef(unir([...prefijo, ...segmentos]).join("/"));
}

function crearDocRef(path) {
  const partes = path.split("/");
  return { kind: "doc", path, id: partes.at(-1), parentPath: partes.slice(0, -1).join("/") };
}

/* ---------------- Consultas ---------------- */

export const where = (campo, op, valor) => ({ tipo: "where", campo, op, valor });
export const orderBy = (campo, direccion = "asc") => ({ tipo: "orderBy", campo, direccion });
export const limit = (n) => ({ tipo: "limit", n });
export const query = (ref, ...restricciones) => ({ kind: "query", path: ref.path, restricciones });

const leerCampo = (obj, campo) => campo.split(".").reduce((acc, k) => (acc == null ? acc : acc[k]), obj);

function cumple(datos, { campo, op, valor }) {
  const v = leerCampo(datos, campo);
  switch (op) {
    case "==": return v === valor;
    case "!=": return v !== valor;
    case "<": return v < valor;
    case "<=": return v <= valor;
    case ">": return v > valor;
    case ">=": return v >= valor;
    case "in": return valor.includes(v);
    case "array-contains": return Array.isArray(v) && v.includes(valor);
    default: throw new Error(`Operador no soportado en modo demo: ${op}`);
  }
}

function comparar(a, b) {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  return a < b ? -1 : a > b ? 1 : 0;
}

function ejecutar(objetivo) {
  const coleccion = getStore()[objetivo.path] || {};
  let filas = Object.entries(coleccion).map(([id, datos]) => ({ id, datos }));
  const restricciones = objetivo.restricciones || [];
  for (const r of restricciones.filter((x) => x.tipo === "where")) filas = filas.filter((f) => cumple(f.datos, r));
  const ordenes = restricciones.filter((x) => x.tipo === "orderBy");
  if (ordenes.length) {
    filas.sort((a, b) => {
      for (const o of ordenes) {
        const c = comparar(leerCampo(a.datos, o.campo), leerCampo(b.datos, o.campo));
        if (c !== 0) return o.direccion === "desc" ? -c : c;
      }
      return 0;
    });
  }
  const tope = restricciones.find((x) => x.tipo === "limit");
  if (tope) filas = filas.slice(0, tope.n);
  return filas;
}

function snapshotDoc(path, id, datos) {
  return {
    id,
    ref: crearDocRef(path),
    exists: () => datos !== undefined,
    data: () => clonar(datos),
  };
}

function snapshotConsulta(objetivo) {
  const docs = ejecutar(objetivo).map((f) => snapshotDoc(`${objetivo.path}/${f.id}`, f.id, f.datos));
  return { docs, empty: docs.length === 0, size: docs.length, forEach: (fn) => docs.forEach(fn) };
}

function leerDoc(ref) {
  return getStore()[ref.parentPath]?.[ref.id];
}

export async function getDoc(ref) {
  return snapshotDoc(ref.path, ref.id, leerDoc(ref));
}

export async function getDocs(objetivo) {
  return snapshotConsulta(objetivo);
}

/* ---------------- Valores especiales ---------------- */

export const serverTimestamp = () => ({ __op: "serverTimestamp" });
export const increment = (n) => ({ __op: "increment", n });
export const arrayUnion = (...valores) => ({ __op: "arrayUnion", valores });

function resolver(anterior, nuevo) {
  if (nuevo && typeof nuevo === "object" && nuevo.__op) {
    if (nuevo.__op === "serverTimestamp") return new Date().toISOString();
    if (nuevo.__op === "increment") return (Number(anterior) || 0) + nuevo.n;
    if (nuevo.__op === "arrayUnion") {
      const base = Array.isArray(anterior) ? anterior : [];
      return [...base, ...nuevo.valores.filter((v) => !base.some((b) => JSON.stringify(b) === JSON.stringify(v)))];
    }
  }
  return clonar(nuevo);
}

function aplicar(anterior, datos) {
  const resultado = { ...(anterior || {}) };
  for (const [k, v] of Object.entries(datos)) resultado[k] = resolver(resultado[k], v);
  return resultado;
}

/* ---------------- Escrituras ---------------- */

function escribir(ref, datos, { merge = false, actualizar = false } = {}) {
  const s = getStore();
  s[ref.parentPath] ||= {};
  const anterior = s[ref.parentPath][ref.id];
  if (actualizar && anterior === undefined) {
    const error = new Error(`No existe el documento ${ref.path}.`);
    error.code = "not-found";
    throw error;
  }
  s[ref.parentPath][ref.id] = aplicar(merge || actualizar ? anterior : {}, datos);
}

function borrar(ref) {
  const s = getStore();
  if (s[ref.parentPath]) delete s[ref.parentPath][ref.id];
}

export async function setDoc(ref, datos, opciones = {}) {
  escribir(ref, datos, { merge: opciones.merge });
  persistir();
  notificar([ref.parentPath]);
}

export async function addDoc(coleccion, datos) {
  const ref = doc(coleccion);
  await setDoc(ref, datos);
  return ref;
}

export async function updateDoc(ref, datos) {
  escribir(ref, datos, { actualizar: true });
  persistir();
  notificar([ref.parentPath]);
}

export async function deleteDoc(ref) {
  borrar(ref);
  persistir();
  notificar([ref.parentPath]);
}

export function writeBatch() {
  const operaciones = [];
  const lote = {
    set(ref, datos, opciones = {}) {
      operaciones.push(() => escribir(ref, datos, { merge: opciones.merge }));
      return lote;
    },
    update(ref, datos) {
      operaciones.push(() => escribir(ref, datos, { actualizar: true }));
      return lote;
    },
    delete(ref) {
      operaciones.push(() => borrar(ref));
      return lote;
    },
    async commit() {
      // Todo o nada, como un lote real de Firestore.
      const respaldo = JSON.stringify(getStore());
      try {
        operaciones.forEach((op) => op());
      } catch (error) {
        store = JSON.parse(respaldo);
        throw error;
      }
      persistir();
      notificarTodo();
    },
  };
  return lote;
}

/* ---------------- Tiempo real ---------------- */

const oyentes = new Set();

function emitir(oyente) {
  try {
    if (oyente.objetivo.kind === "doc") {
      const ref = oyente.objetivo;
      oyente.siguiente(snapshotDoc(ref.path, ref.id, leerDoc(ref)));
    } else {
      oyente.siguiente(snapshotConsulta(oyente.objetivo));
    }
  } catch (error) {
    oyente.error?.(error);
  }
}

function rutaDe(objetivo) {
  return objetivo.kind === "doc" ? objetivo.parentPath : objetivo.path;
}

function notificar(rutas) {
  oyentes.forEach((o) => rutas.includes(rutaDe(o.objetivo)) && queueMicrotask(() => emitir(o)));
}

function notificarTodo() {
  oyentes.forEach((o) => queueMicrotask(() => emitir(o)));
}

export function onSnapshot(objetivo, siguiente, error) {
  const oyente = { objetivo, siguiente, error };
  oyentes.add(oyente);
  setTimeout(() => oyentes.has(oyente) && emitir(oyente), 0);
  return () => oyentes.delete(oyente);
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (evento) => {
    if (evento.key === CLAVE) {
      store = null;
      notificarTodo();
    }
  });
}
