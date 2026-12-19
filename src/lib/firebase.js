import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { localAuth } from "./local/localAuth";
import { localDb } from "./local/localFirestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const requiredKeys = ["apiKey", "authDomain", "projectId", "appId"];
const missingKeys = requiredKeys.filter((key) => !firebaseConfig[key]);

// Igual que en el lab-05, la app se conecta a Firebase con las variables del archivo .env.
// Si faltan, en lugar de detenerse usa el modo demo: un respaldo local que imita a
// Auth y Firestore para poder presentar el proyecto sin conexión.
export const isFirebaseConfigured = missingKeys.length === 0;
export const MODO = isFirebaseConfigured ? "firebase" : "demo";

if (!isFirebaseConfigured && import.meta.env.MODE !== "test") {
  console.info(
    `Modo demo: faltan variables de Firebase (${missingKeys.join(", ")}). Copie .env.example a .env para usar Firebase.`,
  );
}

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;

export const auth = isFirebaseConfigured ? getAuth(app) : localAuth;
export const db = isFirebaseConfigured ? getFirestore(app) : localDb;
