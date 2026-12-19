import { db } from "../../../lib/firebase";
import { addDoc, collection, deleteDoc, doc, getDoc, onSnapshot, orderBy, query, serverTimestamp, toList, updateDoc, where } from "../../../lib/firestore";

const productsRef = () => collection(db, "productos");

// Mismo patrón que el productRepository del lab-05, con los campos del marketplace.
export const productRepository = {
  /** Productos del vendedor, del más reciente al más antiguo (requiere índice compuesto). */
  subscribe(ownerId, onData, onError) {
    const productsQuery = query(productsRef(), where("id_usuario", "==", ownerId), orderBy("fecha_actualizacion", "desc"));
    return onSnapshot(productsQuery, (snapshot) => onData(toList(snapshot)), onError);
  },

  /** Catálogo público: solo productos aprobados. */
  subscribeCatalog(onData, onError) {
    return onSnapshot(query(productsRef(), where("estado_aprobacion", "==", "aprobado")), (snapshot) => onData(toList(snapshot)), onError);
  },

  subscribeAll(onData, onError) {
    return onSnapshot(productsRef(), (snapshot) => onData(toList(snapshot)), onError);
  },

  subscribeOne(id, onData, onError) {
    return onSnapshot(doc(db, "productos", id), (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null), onError);
  },

  async get(id) {
    const snap = await getDoc(doc(db, "productos", id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },

  /** Los productos nuevos quedan pendientes de aprobación del administrador (RF 8c). */
  create(ownerId, business, product) {
    return addDoc(productsRef(), {
      ...product,
      id_usuario: ownerId,
      id_emprendimiento: business.id,
      emprendimiento_nombre: business.nombre,
      estado_aprobacion: "pendiente",
      calificacion_prom: 0,
      num_resenas: 0,
      fecha_creacion: serverTimestamp(),
      fecha_actualizacion: serverTimestamp(),
    });
  },

  update(id, product) {
    return updateDoc(doc(db, "productos", id), { ...product, fecha_actualizacion: serverTimestamp() });
  },

  setActivo(id, activo) {
    return updateDoc(doc(db, "productos", id), { activo, fecha_actualizacion: serverTimestamp() });
  },

  setAprobacion(id, estado_aprobacion) {
    return updateDoc(doc(db, "productos", id), { estado_aprobacion });
  },

  remove(id) {
    return deleteDoc(doc(db, "productos", id));
  },
};
