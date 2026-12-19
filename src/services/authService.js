import {
  createUserWithEmailAndPassword,
  newGoogleProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "../lib/authClient";
import { auth } from "../lib/firebase";
import { userRepository } from "../features/users/repository/userRepository";

const MENSAJES = {
  "auth/invalid-credential": "Credenciales inválidas.",
  "auth/wrong-password": "Credenciales inválidas.",
  "auth/user-not-found": "No existe una cuenta con ese correo.",
  "auth/email-already-in-use": "Ya existe una cuenta con ese correo.",
  "auth/weak-password": "Use una contraseña más segura, con al menos 6 caracteres.",
  "auth/invalid-email": "El correo no es válido.",
  "auth/too-many-requests": "Demasiados intentos. Espere unos minutos.",
  "auth/popup-closed-by-user": "Se cerró la ventana de Google antes de terminar.",
  "auth/operation-not-supported-in-this-environment": "El acceso con Google requiere configurar Firebase (archivo .env).",
};

export const mensajeAuth = (error, fallback = "No fue posible completar la operación.") =>
  MENSAJES[error?.code] || error?.message || fallback;

// Login (RF 1b)
export const login = async (email, password) => {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const perfil = await userRepository.ensureProfile(credential.user);
  if (perfil.estado === "suspendido") {
    await signOut(auth);
    throw new Error("Su cuenta está suspendida. Contacte al administrador.");
  }
  return credential.user;
};

// Register (RF 1a): como comprador o como vendedor.
export const register = async ({ nombre, apellidos, email, telefono, password, tipo_cuenta }) => {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(credential.user, { displayName: `${nombre} ${apellidos}`.trim() });
  await userRepository.ensureProfile(credential.user, { nombre: nombre.trim(), apellidos: apellidos.trim(), telefono: telefono.trim(), tipo_cuenta });
  return credential.user;
};

export const loginWithGoogle = async () => {
  const credential = await signInWithPopup(auth, newGoogleProvider());
  await userRepository.ensureProfile(credential.user);
  return credential.user;
};

export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());

// Logout
export const logout = async () => {
  await signOut(auth);
};
