// Implementación con Firebase: Authentication, Cloud Firestore y Cloud Storage.
// Expone exactamente la misma interfaz que demoApi.js.
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
  increment,
  onSnapshot,
} from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { firebaseConfig } from '../lib/config.js';
import {
  agruparCarritoPorEmprendimiento,
  promedio,
  puedeCambiarEstado,
  puedeResenar,
  validarCarrito,
} from './logic.js';
import { crearSemilla } from './seed.js';

let app, auth, fs, storage;

function init() {
  if (!app) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    fs = getFirestore(app);
    storage = getStorage(app);
  }
}

const ahora = () => new Date().toISOString();
const conId = (snap) => ({ id: snap.id, ...snap.data() });
const col = (nombre) => collection(fs, nombre);
const todos = async (q) => (await getDocs(q)).docs.map(conId);

let usuarioActual = null;

function requiereUsuario() {
  if (!usuarioActual) throw new Error('Debe iniciar sesión.');
  if (usuarioActual.estado === 'suspendido') {
    throw new Error('Su cuenta está suspendida.');
  }
  return usuarioActual;
}

function requiereRol(...roles) {
  const u = requiereUsuario();
  if (!roles.includes(u.rol)) {
    throw new Error('No tiene permisos para esta acción.');
  }
  return u;
}

const MENSAJES_AUTH = {
  'auth/email-already-in-use': 'Ya existe una cuenta con ese correo.',
  'auth/invalid-email': 'El correo no es válido.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/wrong-password': 'Correo o contraseña incorrectos.',
  'auth/user-not-found': 'No hay una cuenta con ese correo.',
  'auth/popup-closed-by-user': 'Se cerró la ventana de Google antes de terminar.',
  'auth/too-many-requests': 'Demasiados intentos. Espere unos minutos.',
};

function traducir(e) {
  return new Error(
    MENSAJES_AUTH[e?.code] || e?.message || 'Ocurrió un error inesperado.'
  );
}

async function asegurarPerfil(fbUser, extra = {}) {
  const refUsuario = doc(fs, 'usuarios', fbUser.uid);
  const snap = await getDoc(refUsuario);

  if (snap.exists()) return conId(snap);

  const [nombre, ...resto] = (fbUser.displayName || '').split(' ');

  const perfil = {
    nombre: extra.nombre || nombre || 'Usuario',
    apellidos: extra.apellidos || resto.join(' '),
    correo: (fbUser.email || '').toLowerCase(),
    telefono: extra.telefono || '',
    rol: 'comprador',
    estado: 'activo',
    fecha_registro: ahora(),
  };

  await setDoc(refUsuario, perfil);
  return { id: fbUser.uid, ...perfil };
}

async function mapasCatalogo() {
  const [emps, ubis, cats] = await Promise.all([
    todos(col('emprendimientos')),
    todos(col('ubicaciones')),
    todos(col('categorias')),
  ]);

  return {
    emps: Object.fromEntries(emps.map((e) => [e.id, e])),
    ubis: Object.fromEntries(ubis.map((u) => [u.id, u])),
    cats: Object.fromEntries(cats.map((c) => [c.id, c])),
  };
}

function enriquecerProducto(p, m) {
  const emp = m.emps[p.id_emprendimiento];
  const ubi = emp && m.ubis[emp.id_ubicacion];

  return {
    ...p,
    emprendimiento_nombre: emp?.nombre || p.emprendimiento_nombre || '',
    emprendimiento_estado: emp?.estado || '',
    canton: ubi?.canton || '',
    distrito: ubi?.distrito || '',
    categoria_nombre: m.cats[p.id_categoria]?.nombre || '',
    calificacion_prom: p.calificacion_prom || 0,
    num_resenas: p.num_resenas || 0,
  };
}

async function enriquecerEmprendimiento(e) {
  const [ubi, duenio] = await Promise.all([
    getDoc(doc(fs, 'ubicaciones', e.id_ubicacion)),
    getDoc(doc(fs, 'usuarios', e.id_usuario)).catch(() => null),
  ]);

  const u = ubi.exists() ? ubi.data() : {};
  const d = duenio && duenio.exists() ? duenio.data() : null;

  return {
    ...e,
    canton: u.canton || '',
    distrito: u.distrito || '',
    provincia: u.provincia || '',
    propietario_nombre: d ? `${d.nombre} ${d.apellidos}` : '',
  };
}

async function cargarPedidos(q) {
  const pedidos = await todos(q);

  return Promise.all(
    pedidos.map(async (p) => ({
      ...p,
      detalles: await todos(collection(fs, 'pedidos', p.id, 'detalles')),
    }))
  ).then((lista) => lista.sort((a, b) => b.fecha.localeCompare(a.fecha)));
}

async function recalcularCalificacion(idProducto) {
  const resenas = await todos(
    query(col('resenas'), where('id_producto', '==', idProducto))
  );

  await updateDoc(doc(fs, 'productos', idProducto), promedio(resenas));
}

export const firebaseApi = {
  modo: 'firebase',

  /* ---------------- Autenticación ---------------- */

  onAuthChange(cb) {
    init();

    let cancelarPerfil = null;

    const cancelarAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (cancelarPerfil) cancelarPerfil();
      cancelarPerfil = null;

      if (!fbUser) {
        usuarioActual = null;
        cb(null);
        return;
      }

      await asegurarPerfil(fbUser);

      cancelarPerfil = onSnapshot(
        doc(fs, 'usuarios', fbUser.uid),
        (snap) => {
          usuarioActual = snap.exists() ? conId(snap) : null;
          cb(usuarioActual);
        }
      );
    });

    return () => {
      cancelarAuth();
      if (cancelarPerfil) cancelarPerfil();
    };
  },

  async register({ nombre, apellidos, correo, password, telefono }) {
    init();

    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        correo.trim(),
        password
      );

      return await asegurarPerfil(cred.user, {
        nombre,
        apellidos,
        telefono,
      });
    } catch (e) {
      throw traducir(e);
    }
  },

  async login(correo, password) {
    init();

    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        correo.trim(),
        password
      );

      const perfil = await asegurarPerfil(cred.user);

      if (perfil.estado === 'suspendido') {
        await signOut(auth);
        throw new Error('Su cuenta está suspendida. Contacte al administrador.');
      }

      return perfil;
    } catch (e) {
      throw traducir(e);
    }
  },

  async loginWithGoogle() {
    init();

    try {
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      return await asegurarPerfil(cred.user);
    } catch (e) {
      throw traducir(e);
    }
  },

  async logout() {
    init();
    await signOut(auth);
  },

  async resetPassword(correo) {
    init();

    try {
      await sendPasswordResetEmail(auth, correo.trim());
      return 'Le enviamos un correo con el enlace para restablecer la contraseña.';
    } catch (e) {
      throw traducir(e);
    }
  },

  async updateProfile(datos) {
    const u = requiereUsuario();

    await updateDoc(doc(fs, 'usuarios', u.id), {
      nombre: datos.nombre,
      apellidos: datos.apellidos,
      telefono: datos.telefono,
    });

    return { ...u, ...datos };
  },

  resetDemo() {},

  /**
   * Importa los datos de demostración en Firestore.
   * Verifica el perfil directamente en Firestore.
   * Guarda los documentos individualmente para identificar
   * exactamente cuál escritura es rechazada.
   */
  async seedCatalogos() {
    init();

    const fbUser = auth.currentUser;

    if (!fbUser) {
      throw new Error('Debe iniciar sesión.');
    }

    const perfilRef = doc(fs, 'usuarios', fbUser.uid);
    const perfilSnap = await getDoc(perfilRef);

    if (!perfilSnap.exists()) {
      throw new Error('No se encontró tu perfil en Firestore.');
    }

    const perfil = perfilSnap.data();
    const rol = String(perfil.rol || '').trim();

    if (perfil.estado !== 'activo' || rol !== 'administrador') {
      throw new Error(
        `Permisos insuficientes. Estado: ${perfil.estado}. Rol: ${rol}.`
      );
    }

    const s = crearSemilla();

    const colecciones = [
      ['categorias', s.categorias],
      ['ubicaciones', s.ubicaciones],
      ['emprendimientos', s.emprendimientos],
      ['productos', s.productos],
    ];

    const resultado = {};

    for (const [nombreColeccion, elementos] of colecciones) {
      let cantidad = 0;

      for (const elemento of elementos) {
        const { id, ...datos } = elemento;

        // Los productos guardan el dueño y el nombre del emprendimiento
        // (desnormalizados), igual que los que crea un emprendedor.
        if (nombreColeccion === 'productos') {
          const emp = s.emprendimientos.find((e) => e.id === datos.id_emprendimiento);
          datos.id_usuario = emp?.id_usuario || '';
          datos.emprendimiento_nombre = emp?.nombre || '';
        }

        try {
          await setDoc(
            doc(fs, nombreColeccion, id),
            datos,
            { merge: true }
          );

          cantidad++;
        } catch (error) {
          throw new Error(
            `Falló ${nombreColeccion}/${id}: ${error.code || ''} ${error.message}`
          );
        }
      }

      resultado[nombreColeccion] = cantidad;
    }

    return {
      categorias: resultado.categorias,
      ubicaciones: resultado.ubicaciones,
      emprendimientos: resultado.emprendimientos,
      productos: resultado.productos,
    };
  },

  /* ---------------- Catálogos ---------------- */

  async listCategorias() {
    init();

    return (await todos(col('categorias'))).sort(
      (a, b) => a.nombre.localeCompare(b.nombre)
    );
  },

  async addCategoria({ nombre, descripcion }) {
    requiereRol('administrador');

    const datos = {
      nombre: nombre.trim(),
      descripcion: descripcion || '',
    };

    const r = await addDoc(col('categorias'), datos);
    return { id: r.id, ...datos };
  },

  async deleteCategoria(id) {
    requiereRol('administrador');

    const usados = await getDocs(
      query(col('productos'), where('id_categoria', '==', id))
    );

    if (!usados.empty) {
      throw new Error('No se puede eliminar: hay productos en esta categoría.');
    }

    await deleteDoc(doc(fs, 'categorias', id));
  },

  async listUbicaciones() {
    init();

    return (await todos(col('ubicaciones'))).sort(
      (a, b) => a.canton.localeCompare(b.canton)
    );
  },

  async addUbicacion({ provincia, canton, distrito }) {
    requiereRol('administrador');

    const datos = {
      provincia: provincia.trim(),
      canton: canton.trim(),
      distrito: distrito.trim(),
    };

    const r = await addDoc(col('ubicaciones'), datos);
    return { id: r.id, ...datos };
  },

  async deleteUbicacion(id) {
    requiereRol('administrador');

    const usados = await getDocs(
      query(col('emprendimientos'), where('id_ubicacion', '==', id))
    );

    if (!usados.empty) {
      throw new Error('No se puede eliminar: hay emprendimientos en esta ubicación.');
    }

    await deleteDoc(doc(fs, 'ubicaciones', id));
  },

  /* ---------------- Usuarios ---------------- */

  async listUsuarios() {
    requiereRol('administrador');

    return (await todos(col('usuarios'))).sort(
      (a, b) => b.fecha_registro.localeCompare(a.fecha_registro)
    );
  },

  async setUsuarioEstado(id, estado) {
    const admin = requiereRol('administrador');

    if (id === admin.id) {
      throw new Error('No puede suspender su propia cuenta.');
    }

    await updateDoc(doc(fs, 'usuarios', id), { estado });
  },

  /* ---------------- Emprendimientos ---------------- */

  async listEmprendimientos({ estado } = {}) {
    init();

    const q = estado
      ? query(col('emprendimientos'), where('estado', '==', estado))
      : col('emprendimientos');

    const lista = await Promise.all(
      (await todos(q)).map(enriquecerEmprendimiento)
    );

    return lista.sort((a, b) => a.nombre.localeCompare(b.nombre));
  },

  async getEmprendimiento(id) {
    init();

    const snap = await getDoc(doc(fs, 'emprendimientos', id));

    return snap.exists()
      ? enriquecerEmprendimiento(conId(snap))
      : null;
  },

  async getMiEmprendimiento() {
    const u = requiereUsuario();

    const lista = await todos(
      query(col('emprendimientos'), where('id_usuario', '==', u.id))
    );

    return lista.length
      ? enriquecerEmprendimiento(lista[0])
      : null;
  },

  async createEmprendimiento(datos) {
    const u = requiereUsuario();

    const existentes = await getDocs(
      query(col('emprendimientos'), where('id_usuario', '==', u.id))
    );

    if (!existentes.empty) {
      throw new Error('Ya tiene un emprendimiento registrado.');
    }

    const e = {
      id_usuario: u.id,
      id_ubicacion: datos.id_ubicacion,
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion || '',
      telefono_contacto: datos.telefono_contacto,
      logo_url: datos.logo_url || '',
      estado: 'pendiente',
      fecha_creacion: ahora(),
    };

    const r = await addDoc(col('emprendimientos'), e);

    return enriquecerEmprendimiento({ id: r.id, ...e });
  },

  async updateEmprendimiento(id, datos) {
    requiereUsuario();

    const cambios = {};

    for (const k of [
      'nombre',
      'descripcion',
      'telefono_contacto',
      'id_ubicacion',
      'logo_url',
    ]) {
      if (k in datos) cambios[k] = datos[k];
    }

    await updateDoc(doc(fs, 'emprendimientos', id), cambios);

    return this.getEmprendimiento(id);
  },

  async setEmprendimientoEstado(id, estado) {
    requiereRol('administrador');

    const snap = await getDoc(doc(fs, 'emprendimientos', id));
    const e = snap.data();

    const batch = writeBatch(fs);

    batch.update(doc(fs, 'emprendimientos', id), { estado });

    if (estado === 'aprobado') {
      const duenio = await getDoc(doc(fs, 'usuarios', e.id_usuario));

      if (duenio.exists() && duenio.data().rol === 'comprador') {
        batch.update(duenio.ref, { rol: 'emprendedor' });
      }
    }

    await batch.commit();
  },

  /* ---------------- Productos ---------------- */

  async listProductos({ id_emprendimiento, incluirInactivos } = {}) {
    init();

    const q = id_emprendimiento
      ? query(
          col('productos'),
          where('id_emprendimiento', '==', id_emprendimiento)
        )
      : col('productos');

    const [productos, m] = await Promise.all([
      todos(q),
      mapasCatalogo(),
    ]);

    return productos
      .map((p) => enriquecerProducto(p, m))
      .filter(
        (p) =>
          incluirInactivos ||
          (p.activo && p.emprendimiento_estado === 'aprobado')
      );
  },

  async getProducto(id) {
    init();

    const snap = await getDoc(doc(fs, 'productos', id));

    if (!snap.exists()) return null;

    return enriquecerProducto(conId(snap), await mapasCatalogo());
  },

  async createProducto(datos) {
    const u = requiereRol('emprendedor', 'administrador');
    const emp = await this.getMiEmprendimiento();

    if (!emp) {
      throw new Error('Primero registre su emprendimiento.');
    }

    const p = {
      id_emprendimiento: emp.id,
      id_usuario: u.id,
      emprendimiento_nombre: emp.nombre,
      id_categoria: datos.id_categoria,
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion || '',
      precio: Number(datos.precio),
      existencias: Number(datos.existencias),
      imagen_url: datos.imagen_url || '',
      activo: datos.activo !== false,
      calificacion_prom: 0,
      num_resenas: 0,
      fecha_publicacion: ahora(),
    };

    if (!(p.precio > 0)) {
      throw new Error('El precio debe ser mayor que 0.');
    }

    if (!(p.existencias >= 0)) {
      throw new Error('Las existencias no pueden ser negativas.');
    }

    const r = await addDoc(col('productos'), p);

    return { id: r.id, ...p };
  },

  async updateProducto(id, datos) {
    requiereUsuario();

    const cambios = {};

    for (const k of [
      'nombre',
      'descripcion',
      'id_categoria',
      'imagen_url',
      'activo',
    ]) {
      if (k in datos) cambios[k] = datos[k];
    }

    if ('precio' in datos) cambios.precio = Number(datos.precio);
    if ('existencias' in datos) cambios.existencias = Number(datos.existencias);

    await updateDoc(doc(fs, 'productos', id), cambios);

    return this.getProducto(id);
  },

  async deleteProducto(id) {
    requiereUsuario();
    await deleteDoc(doc(fs, 'productos', id));
  },

  async uploadImagen(archivo) {
    const u = requiereUsuario();

    if (!archivo.type.startsWith('image/')) {
      throw new Error('El archivo debe ser una imagen.');
    }

    if (archivo.size > 5 * 1024 * 1024) {
      throw new Error('La imagen no puede superar 5 MB.');
    }

    const nombre = `${Date.now()}-${archivo.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
    const destino = ref(storage, `imagenes/${u.id}/${nombre}`);

    await uploadBytes(destino, archivo, { contentType: archivo.type });

    return getDownloadURL(destino);
  },

  /* ---------------- Pedidos ---------------- */

  async createPedidos(items, { metodo_entrega, nota }) {
    const u = requiereUsuario();
    const m = await mapasCatalogo();

    const snaps = await Promise.all(
      items.map((i) => getDoc(doc(fs, 'productos', i.id_producto)))
    );

    const porId = Object.fromEntries(
      snaps
        .filter((s) => s.exists())
        .map((s) => [
          s.id,
          enriquecerProducto(conId(s), m),
        ])
    );

    const errores = validarCarrito(items, porId);

    if (errores.length) {
      throw new Error(errores.join(' '));
    }

    const grupos = agruparCarritoPorEmprendimiento(items, porId);
    const batch = writeBatch(fs);
    const creados = [];

    for (const g of grupos) {
      const refPedido = doc(col('pedidos'));

      const pedido = {
        id_comprador: u.id,
        comprador_nombre: `${u.nombre} ${u.apellidos}`,
        comprador_telefono: u.telefono || '',
        id_emprendimiento: g.id_emprendimiento,
        id_duenio: m.emps[g.id_emprendimiento]?.id_usuario || '',
        emprendimiento_nombre: g.emprendimiento_nombre,
        fecha: ahora(),
        estado: 'pendiente',
        metodo_entrega,
        nota: nota || '',
        total: g.total,
        productos_ids: g.detalles.map((d) => d.id_producto),
      };

      batch.set(refPedido, pedido);

      for (const det of g.detalles) {
        batch.set(
          doc(fs, 'pedidos', refPedido.id, 'detalles', det.id_producto),
          det
        );
      }

      creados.push({
        id: refPedido.id,
        ...pedido,
        detalles: g.detalles,
      });
    }

    for (const it of items) {
      batch.update(
        doc(fs, 'productos', it.id_producto),
        { existencias: increment(-it.cantidad) }
      );
    }

    await batch.commit();

    return creados;
  },

  async listMisPedidos() {
    const u = requiereUsuario();

    return cargarPedidos(
      query(col('pedidos'), where('id_comprador', '==', u.id))
    );
  },

  async listPedidosEmprendimiento(idEmprendimiento) {
    const u = requiereUsuario();

    // La consulta filtra por id_duenio para que las reglas de seguridad puedan validarla.
    const q =
      u.rol === 'administrador'
        ? query(
            col('pedidos'),
            where('id_emprendimiento', '==', idEmprendimiento)
          )
        : query(
            col('pedidos'),
            where('id_duenio', '==', u.id),
            where('id_emprendimiento', '==', idEmprendimiento)
          );

    return cargarPedidos(q);
  },

  async updatePedidoEstado(id, estado) {
    requiereUsuario();

    const snap = await getDoc(doc(fs, 'pedidos', id));
    const p = conId(snap);

    if (!puedeCambiarEstado(p.estado, estado)) {
      throw new Error(`No se puede pasar de ${p.estado} a ${estado}.`);
    }

    const batch = writeBatch(fs);

    batch.update(snap.ref, { estado });

    if (estado === 'cancelado') {
      const detalles = await todos(
        collection(fs, 'pedidos', id, 'detalles')
      );

      for (const d of detalles) {
        batch.update(
          doc(fs, 'productos', d.id_producto),
          { existencias: increment(d.cantidad) }
        );
      }
    }

    await batch.commit();

    return { ...p, estado };
  },

  /* ---------------- Reseñas ---------------- */

  async listResenasProducto(idProducto) {
    init();

    return (
      await todos(
        query(col('resenas'), where('id_producto', '==', idProducto))
      )
    ).sort((a, b) => b.fecha.localeCompare(a.fecha));
  },

  async puedeResenar(idProducto) {
    if (!usuarioActual) return false;

    const [pedidos, resenas] = await Promise.all([
      cargarPedidos(
        query(
          col('pedidos'),
          where('id_comprador', '==', usuarioActual.id),
          where('productos_ids', 'array-contains', idProducto)
        )
      ),
      todos(
        query(
          col('resenas'),
          where('id_producto', '==', idProducto),
          where('id_usuario', '==', usuarioActual.id)
        )
      ),
    ]);

    return puedeResenar({
      pedidos,
      resenas,
      idUsuario: usuarioActual.id,
      idProducto,
    });
  },

  async createResena({ id_producto, calificacion, comentario }) {
    const u = requiereUsuario();

    if (!(await this.puedeResenar(id_producto))) {
      throw new Error(
        'Solo puede calificar productos de pedidos entregados, una vez por producto.'
      );
    }

    const cal = Number(calificacion);

    if (!(cal >= 1 && cal <= 5)) {
      throw new Error('La calificación debe estar entre 1 y 5.');
    }

    const r = {
      id_usuario: u.id,
      usuario_nombre: `${u.nombre} ${(u.apellidos || '').charAt(0)}.`,
      id_producto,
      calificacion: cal,
      comentario: comentario || '',
      fecha: ahora(),
    };

    // Id determinista: una reseña por usuario y producto.
    const id = `${u.id}_${id_producto}`;

    await setDoc(doc(fs, 'resenas', id), r);
    await recalcularCalificacion(id_producto);

    return { id, ...r };
  },

  async listTodasResenas() {
    requiereRol('administrador');

    const [resenas, productos] = await Promise.all([
      todos(col('resenas')),
      todos(col('productos')),
    ]);

    const nombres = Object.fromEntries(
      productos.map((p) => [p.id, p.nombre])
    );

    return resenas
      .map((r) => ({
        ...r,
        producto_nombre: nombres[r.id_producto] || '',
      }))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  },

  async deleteResena(id) {
    requiereRol('administrador');

    const snap = await getDoc(doc(fs, 'resenas', id));

    await deleteDoc(doc(fs, 'resenas', id));

    if (snap.exists()) {
      await recalcularCalificacion(snap.data().id_producto);
    }
  },
};