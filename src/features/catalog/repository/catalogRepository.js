import { db } from "../../../lib/firebase";
import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, query, setDoc, toList, where, writeBatch } from "../../../lib/firestore";
import { CATEGORIAS, EMPRENDIMIENTOS, PRODUCTOS, UBICACIONES } from "../../../lib/local/seed";

const categoriasRef = () => collection(db, "categorias");
const ubicacionesRef = () => collection(db, "ubicaciones");

const porNombre = (a, b) => (a.nombre || "").localeCompare(b.nombre || "");
const porCanton = (a, b) => `${a.canton}${a.distrito}`.localeCompare(`${b.canton}${b.distrito}`);

// Categorías y ubicaciones (RF 2b y RF 3a).
export const catalogRepository = {
  subscribeCategorias(onData, onError) {
    return onSnapshot(categoriasRef(), (snap) => onData(toList(snap).sort(porNombre)), onError);
  },

  subscribeUbicaciones(onData, onError) {
    return onSnapshot(ubicacionesRef(), (snap) => onData(toList(snap).sort(porCanton)), onError);
  },

  addCategoria({ nombre, descripcion }) {
    return addDoc(categoriasRef(), { nombre: nombre.trim(), descripcion: (descripcion || "").trim() });
  },

  async removeCategoria(id) {
    const usados = await getDocs(query(collection(db, "productos"), where("id_categoria", "==", id)));
    if (!usados.empty) throw new Error("No se puede eliminar: hay productos en esta categoría.");
    return deleteDoc(doc(db, "categorias", id));
  },

  addUbicacion({ provincia, canton, distrito }) {
    return addDoc(ubicacionesRef(), { provincia: provincia.trim(), canton: canton.trim(), distrito: distrito.trim() });
  },

  async removeUbicacion(id) {
    const usados = await getDocs(query(collection(db, "emprendimientos"), where("id_ubicacion", "==", id)));
    if (!usados.empty) throw new Error("No se puede eliminar: hay emprendimientos en esta ubicación.");
    return deleteDoc(doc(db, "ubicaciones", id));
  },

  /**
   * Carga en Firestore los datos de ejemplo (categorías, ubicaciones, emprendimientos y productos),
   * documento por documento para indicar exactamente cuál escritura se rechaza.
   * Basado en la corrección de Gabriel Guzmán.
   */
  async seedDemoData() {
    const colecciones = [
      ["categorias", CATEGORIAS],
      ["ubicaciones", UBICACIONES],
      ["emprendimientos", EMPRENDIMIENTOS],
      ["productos", PRODUCTOS],
    ];
    const resultado = {};
    for (const [nombre, elementos] of colecciones) {
      for (const { id, ...datos } of elementos) {
        try {
          await setDoc(doc(db, nombre, id), datos, { merge: true });
        } catch (error) {
          throw new Error(`Falló ${nombre}/${id}: ${error.code || ""} ${error.message}`, { cause: error });
        }
      }
      resultado[nombre] = elementos.length;
    }
    return resultado;
  },
};

/** Utilidad para pruebas y para quien necesite un lote sin depender del SDK. */
export const nuevoLote = () => writeBatch(db);
