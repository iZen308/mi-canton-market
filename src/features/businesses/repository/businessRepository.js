import { db } from "../../../lib/firebase";
import { addDoc, collection, doc, getDoc, onSnapshot, query, serverTimestamp, toList, updateDoc, where, writeBatch } from "../../../lib/firestore";

const emprendimientosRef = () => collection(db, "emprendimientos");

// Emprendimientos (cuentas de vendedor) y su aprobación (RF 8c).
export const businessRepository = {
  subscribeAll(onData, onError) {
    return onSnapshot(emprendimientosRef(), (snap) => onData(toList(snap)), onError);
  },

  subscribeApproved(onData, onError) {
    return onSnapshot(query(emprendimientosRef(), where("estado", "==", "aprobado")), (snap) => onData(toList(snap)), onError);
  },

  subscribeByOwner(ownerId, onData, onError) {
    return onSnapshot(query(emprendimientosRef(), where("id_usuario", "==", ownerId)), (snap) => onData(toList(snap)[0] || null), onError);
  },

  subscribe(id, onData, onError) {
    return onSnapshot(doc(db, "emprendimientos", id), (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null), onError);
  },

  async get(id) {
    const snap = await getDoc(doc(db, "emprendimientos", id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },

  create(ownerId, business) {
    return addDoc(emprendimientosRef(), {
      ...business,
      id_usuario: ownerId,
      estado: "pendiente",
      calificacion_prom: 0,
      num_resenas: 0,
      fecha_creacion: serverTimestamp(),
    });
  },

  update(id, business) {
    return updateDoc(doc(db, "emprendimientos", id), business);
  },

  /** Al aprobar un emprendimiento, su dueño pasa a tener el rol de emprendedor. */
  async setEstado(business, estado, ownerProfile) {
    const lote = writeBatch(db);
    lote.update(doc(db, "emprendimientos", business.id), { estado });
    if (estado === "aprobado" && ownerProfile?.rol === "comprador") lote.update(doc(db, "usuarios", business.id_usuario), { rol: "emprendedor" });
    await lote.commit();
  },
};
