import { db } from "../../../lib/firebase";
import { collection, doc, getDoc, onSnapshot, serverTimestamp, setDoc, toList, updateDoc } from "../../../lib/firestore";

const usuarioRef = (uid) => doc(db, "usuarios", uid);

// Perfiles de usuario (RF 1a y 1c).
export const userRepository = {
  subscribe(uid, onData, onError) {
    return onSnapshot(usuarioRef(uid), (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null), onError);
  },

  async get(uid) {
    const snap = await getDoc(usuarioRef(uid));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },

  /** Crea el perfil si no existe. Todos inician como compradores; el rol de emprendedor lo da la aprobación. */
  async ensureProfile(user, extra = {}) {
    const existente = await this.get(user.uid);
    if (existente) return existente;
    const [nombre, ...resto] = (user.displayName || "").split(" ");
    const perfil = {
      nombre: extra.nombre || nombre || "Usuario",
      apellidos: extra.apellidos || resto.join(" "),
      correo: (user.email || "").toLowerCase(),
      telefono: extra.telefono || "",
      tipo_cuenta: extra.tipo_cuenta === "vendedor" ? "vendedor" : "comprador",
      rol: "comprador",
      estado: "activo",
      direcciones: [],
      fecha_registro: serverTimestamp(),
    };
    await setDoc(usuarioRef(user.uid), perfil);
    return { id: user.uid, ...perfil };
  },

  updateProfile(uid, { nombre, apellidos, telefono }) {
    return updateDoc(usuarioRef(uid), { nombre: nombre.trim(), apellidos: apellidos.trim(), telefono: telefono.trim() });
  },

  updateDirecciones(uid, direcciones) {
    return updateDoc(usuarioRef(uid), { direcciones });
  },

  subscribeAll(onData, onError) {
    return onSnapshot(collection(db, "usuarios"), (snap) => onData(toList(snap)), onError);
  },

  setEstado(uid, estado) {
    return updateDoc(usuarioRef(uid), { estado });
  },
};
