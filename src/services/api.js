// Punto único de acceso a datos. Los componentes nunca importan Firebase directamente:
// así se puede cambiar de proveedor o usar el modo demo sin tocar la interfaz.
import { isFirebaseConfigured } from '../lib/config.js';
import { demoApi } from './demoApi.js';
import { firebaseApi } from './firebaseApi.js';

export const api = isFirebaseConfigured ? firebaseApi : demoApi;
