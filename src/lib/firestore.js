// Funciones de Firestore usadas por los repositorios. En modo Firebase son las del SDK
// oficial; en modo demo, las del respaldo local con la misma firma. Así cada repositorio
// se escribe una sola vez, igual que en el lab-05.
import * as sdk from "firebase/firestore";
import * as local from "./local/localFirestore";
import { isFirebaseConfigured } from "./firebase";

const impl = isFirebaseConfigured ? sdk : local;

export const collection = (...args) => impl.collection(...args);
export const doc = (...args) => impl.doc(...args);
export const query = (...args) => impl.query(...args);
export const where = (...args) => impl.where(...args);
export const orderBy = (...args) => impl.orderBy(...args);
export const limit = (...args) => impl.limit(...args);
export const getDoc = (...args) => impl.getDoc(...args);
export const getDocs = (...args) => impl.getDocs(...args);
export const addDoc = (...args) => impl.addDoc(...args);
export const setDoc = (...args) => impl.setDoc(...args);
export const updateDoc = (...args) => impl.updateDoc(...args);
export const deleteDoc = (...args) => impl.deleteDoc(...args);
export const onSnapshot = (...args) => impl.onSnapshot(...args);
export const writeBatch = (...args) => impl.writeBatch(...args);
export const serverTimestamp = (...args) => impl.serverTimestamp(...args);
export const increment = (...args) => impl.increment(...args);
export const arrayUnion = (...args) => impl.arrayUnion(...args);

/** Convierte a lista los documentos de un snapshot de consulta. */
export const toList = (snapshot) => snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
