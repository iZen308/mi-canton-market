// Funciones de Firebase Authentication (SDK oficial o respaldo local del modo demo).
import * as sdk from "firebase/auth";
import * as local from "./local/localAuth";
import { isFirebaseConfigured } from "./firebase";

const impl = isFirebaseConfigured ? sdk : local;

export const onAuthStateChanged = (...args) => impl.onAuthStateChanged(...args);
export const createUserWithEmailAndPassword = (...args) => impl.createUserWithEmailAndPassword(...args);
export const signInWithEmailAndPassword = (...args) => impl.signInWithEmailAndPassword(...args);
export const signOut = (...args) => impl.signOut(...args);
export const sendPasswordResetEmail = (...args) => impl.sendPasswordResetEmail(...args);
export const updateProfile = (...args) => impl.updateProfile(...args);
export const signInWithPopup = (...args) => impl.signInWithPopup(...args);
export const newGoogleProvider = () => (isFirebaseConfigured ? new sdk.GoogleAuthProvider() : null);
