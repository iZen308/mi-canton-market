// Respaldo local de Firebase Authentication para el modo demo.
// Misma firma que el SDK: onAuthStateChanged, createUserWithEmailAndPassword, etc.
// Las contraseñas de este modo son de prueba y solo viven en el navegador.
import { crearSemilla } from "./seed";

const CLAVE = "mcm_demo_auth_v2";
// La sesión vive en sessionStorage: cada pestaña puede tener su propio usuario
// (por ejemplo, el comprador en una y el vendedor en otra para probar el chat).
const CLAVE_SESION = "mcm_demo_sesion_v2";
const sesionStore = () => window.sessionStorage;

export const localAuth = { kind: "local-auth", currentUser: null };

function cargar() {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) return JSON.parse(crudo);
  } catch {
    /* se reconstruye abajo */
  }
  const cuentas = crearSemilla().cuentas;
  localStorage.setItem(CLAVE, JSON.stringify(cuentas));
  return cuentas;
}

const guardar = (cuentas) => localStorage.setItem(CLAVE, JSON.stringify(cuentas));
const publico = (c) => (c ? { uid: c.uid, email: c.email, displayName: c.displayName || null } : null);

function errorAuth(code, message) {
  const e = new Error(message);
  e.code = code;
  return e;
}

const oyentes = new Set();

function sesion() {
  const uid = sesionStore().getItem(CLAVE_SESION);
  return publico(cargar().find((c) => c.uid === uid));
}

function notificar() {
  localAuth.currentUser = sesion();
  oyentes.forEach((cb) => cb(localAuth.currentUser));
}

export function resetLocalAuth() {
  localStorage.removeItem(CLAVE);
  sesionStore().removeItem(CLAVE_SESION);
  notificar();
}

export function onAuthStateChanged(_auth, callback) {
  oyentes.add(callback);
  localAuth.currentUser = sesion();
  setTimeout(() => oyentes.has(callback) && callback(localAuth.currentUser), 0);
  return () => oyentes.delete(callback);
}

export async function createUserWithEmailAndPassword(_auth, email, password) {
  const correo = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) throw errorAuth("auth/invalid-email", "Correo inválido.");
  if (!password || password.length < 6) throw errorAuth("auth/weak-password", "Contraseña débil.");
  const cuentas = cargar();
  if (cuentas.some((c) => c.email === correo)) throw errorAuth("auth/email-already-in-use", "Correo en uso.");
  const cuenta = { uid: `usr-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, email: correo, password, displayName: null };
  cuentas.push(cuenta);
  guardar(cuentas);
  sesionStore().setItem(CLAVE_SESION, cuenta.uid);
  notificar();
  return { user: publico(cuenta) };
}

export async function signInWithEmailAndPassword(_auth, email, password) {
  const correo = String(email || "").trim().toLowerCase();
  const cuenta = cargar().find((c) => c.email === correo);
  if (!cuenta || cuenta.password !== password) throw errorAuth("auth/invalid-credential", "Credenciales inválidas.");
  sesionStore().setItem(CLAVE_SESION, cuenta.uid);
  notificar();
  return { user: publico(cuenta) };
}

export async function signOut() {
  sesionStore().removeItem(CLAVE_SESION);
  notificar();
}

export async function sendPasswordResetEmail(_auth, email) {
  const correo = String(email || "").trim().toLowerCase();
  if (!cargar().some((c) => c.email === correo)) throw errorAuth("auth/user-not-found", "No existe la cuenta.");
}

export async function updateProfile(user, { displayName }) {
  const cuentas = cargar();
  const cuenta = cuentas.find((c) => c.uid === user.uid);
  if (cuenta) {
    cuenta.displayName = displayName;
    guardar(cuentas);
    notificar();
  }
}

export async function signInWithPopup() {
  throw errorAuth("auth/operation-not-supported-in-this-environment", "El acceso con Google requiere configurar Firebase.");
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (evento) => {
    if (evento.key === CLAVE) notificar();
  });
}
