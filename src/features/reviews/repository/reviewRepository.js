import { db } from "../../../lib/firebase";
import { collection, deleteDoc, doc, getDocs, onSnapshot, query, serverTimestamp, setDoc, toList, updateDoc, where } from "../../../lib/firestore";
import { nombreCorto, promedio, validarResena } from "../domain/review";

const porFecha = (lista) => lista.sort((a, b) => String(b.fecha_iso || "").localeCompare(String(a.fecha_iso || "")));

async function recalcular(coleccion, campo, idObjetivo, coleccionObjetivo) {
  const snap = await getDocs(query(collection(db, coleccion), where(campo, "==", idObjetivo)));
  await updateDoc(doc(db, coleccionObjetivo, idObjetivo), promedio(toList(snap)));
}

function crearResena({ coleccion, campo, coleccionObjetivo }) {
  return async (perfil, idObjetivo, { calificacion, comentario }) => {
    const { valido, errores } = validarResena({ calificacion, comentario });
    if (!valido) throw new Error(Object.values(errores)[0]);
    // El id combina usuario y objetivo: así solo puede existir una reseña por persona.
    await setDoc(doc(db, coleccion, `${perfil.id}_${idObjetivo}`), {
      id_usuario: perfil.id,
      usuario_nombre: nombreCorto(perfil),
      [campo]: idObjetivo,
      calificacion: Number(calificacion),
      comentario: String(comentario || "").trim(),
      fecha: serverTimestamp(),
      fecha_iso: new Date().toISOString(),
    });
    await recalcular(coleccion, campo, idObjetivo, coleccionObjetivo);
  };
}

// Calificaciones y reseñas de productos y vendedores (RF 7a y 7b).
export const reviewRepository = {
  subscribeByProduct(idProducto, onData, onError) {
    return onSnapshot(query(collection(db, "resenas"), where("id_producto", "==", idProducto)), (s) => onData(porFecha(toList(s))), onError);
  },

  subscribeByBusiness(idEmprendimiento, onData, onError) {
    return onSnapshot(query(collection(db, "resenas_emprendimientos"), where("id_emprendimiento", "==", idEmprendimiento)), (s) => onData(porFecha(toList(s))), onError);
  },

  subscribeMine(uid, onData, onError) {
    let productos = [];
    let emprendimientos = [];
    const emitir = () => onData({ productos, emprendimientos });
    const a = onSnapshot(query(collection(db, "resenas"), where("id_usuario", "==", uid)), (s) => { productos = toList(s); emitir(); }, onError);
    const b = onSnapshot(query(collection(db, "resenas_emprendimientos"), where("id_usuario", "==", uid)), (s) => { emprendimientos = toList(s); emitir(); }, onError);
    return () => { a(); b(); };
  },

  subscribeAll(onData, onError) {
    let productos = [];
    let emprendimientos = [];
    const emitir = () => onData([...productos.map((r) => ({ ...r, tipo: "producto" })), ...emprendimientos.map((r) => ({ ...r, tipo: "emprendimiento" }))]);
    const a = onSnapshot(collection(db, "resenas"), (s) => { productos = toList(s); emitir(); }, onError);
    const b = onSnapshot(collection(db, "resenas_emprendimientos"), (s) => { emprendimientos = toList(s); emitir(); }, onError);
    return () => { a(); b(); };
  },

  createForProduct: crearResena({ coleccion: "resenas", campo: "id_producto", coleccionObjetivo: "productos" }),
  createForBusiness: crearResena({ coleccion: "resenas_emprendimientos", campo: "id_emprendimiento", coleccionObjetivo: "emprendimientos" }),

  async remove(resena) {
    const producto = resena.tipo !== "emprendimiento";
    await deleteDoc(doc(db, producto ? "resenas" : "resenas_emprendimientos", resena.id));
    if (producto) await recalcular("resenas", "id_producto", resena.id_producto, "productos");
    else await recalcular("resenas_emprendimientos", "id_emprendimiento", resena.id_emprendimiento, "emprendimientos");
  },
};
