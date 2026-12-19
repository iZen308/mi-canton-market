import { db } from "../../../lib/firebase";
import { collection, onSnapshot, query, toList, where } from "../../../lib/firestore";

// Correos generados por la aplicación (colección `mail`). Con la extensión "Trigger Email
// from Firestore" instalada en Firebase se envían de verdad; en todo caso quedan visibles
// en la bandeja "Mis correos" de cada usuario.
export const mailRepository = {
  subscribeInbox(uid, onData, onError) {
    return onSnapshot(
      query(collection(db, "mail"), where("id_usuario", "==", uid)),
      (snap) => onData(toList(snap).sort((a, b) => String(b.fecha_iso).localeCompare(String(a.fecha_iso)))),
      onError,
    );
  },
};
