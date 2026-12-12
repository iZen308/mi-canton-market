// Implementación del modo demo: los datos viven en localStorage del navegador.
// Expone exactamente la misma interfaz que firebaseApi.js.
import { crearSemilla, DEMO_PASSWORD } from './seed.js';
import {
  agruparCarritoPorEmprendimiento,
  promedio,
  puedeCambiarEstado,
  puedeResenar,
  validarCarrito,
} from './logic.js';

const CLAVE_DB = 'mcm_demo_db_v1';
const CLAVE_SESION = 'mcm_demo_sesion_v1';

const ahora = () => new Date().toISOString();
const nuevoId = (prefijo) => `${prefijo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const copia = (x) => JSON.parse(JSON.stringify(x));
const espera = () => new Promise((r) => setTimeout(r, 0));

function cargar() {
  const crudo = localStorage.getItem(CLAVE_DB);
  if (crudo) return JSON.parse(crudo);
  const semilla = crearSemilla();
  semilla.credenciales = Object.fromEntries(semilla.usuarios.map((u) => [u.correo, DEMO_PASSWORD]));
  localStorage.setItem(CLAVE_DB, JSON.stringify(semilla));
  return semilla;
}

let db = null;
const getDb = () => (db ||= cargar());
const guardar = () => localStorage.setItem(CLAVE_DB, JSON.stringify(getDb()));

const oyentes = new Set();
function sesionActual() {
  const id = localStorage.getItem(CLAVE_SESION);
  return id ? getDb().usuarios.find((u) => u.id === id) || null : null;
}
function notificar() {
  const u = sesionActual();
  oyentes.forEach((cb) => cb(u ? copia(u) : null));
}
function requiereUsuario() {
  const u = sesionActual();
  if (!u) throw new Error('Debe iniciar sesión.');
  if (u.estado === 'suspendido') throw new Error('Su cuenta está suspendida.');
  return u;
}
function requiereRol(...roles) {
  const u = requiereUsuario();
  if (!roles.includes(u.rol)) throw new Error('No tiene permisos para esta acción.');
  return u;
}

function enriquecerProducto(p) {
  const d = getDb();
  const emp = d.emprendimientos.find((e) => e.id === p.id_emprendimiento);
  const ubi = emp && d.ubicaciones.find((u) => u.id === emp.id_ubicacion);
  const cat = d.categorias.find((c) => c.id === p.id_categoria);
  const resenas = d.resenas.filter((r) => r.id_producto === p.id);
  return {
    ...copia(p),
    emprendimiento_nombre: emp?.nombre || '',
    emprendimiento_estado: emp?.estado || '',
    canton: ubi?.canton || '',
    distrito: ubi?.distrito || '',
    categoria_nombre: cat?.nombre || '',
    ...promedio(resenas),
  };
}

function enriquecerEmprendimiento(e) {
  const d = getDb();
  const ubi = d.ubicaciones.find((u) => u.id === e.id_ubicacion);
  const duenio = d.usuarios.find((u) => u.id === e.id_usuario);
  return {
    ...copia(e),
    canton: ubi?.canton || '',
    distrito: ubi?.distrito || '',
    provincia: ubi?.provincia || '',
    propietario_nombre: duenio ? `${duenio.nombre} ${duenio.apellidos}` : '',
  };
}

function enriquecerPedido(p) {
  const d = getDb();
  const comprador = d.usuarios.find((u) => u.id === p.id_comprador);
  const emp = d.emprendimientos.find((e) => e.id === p.id_emprendimiento);
  return {
    ...copia(p),
    comprador_nombre: comprador ? `${comprador.nombre} ${comprador.apellidos}` : '',
    comprador_telefono: comprador?.telefono || '',
    emprendimiento_nombre: emp?.nombre || '',
  };
}

async function imagenADataUrl(archivo) {
  const leer = () =>
    new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(archivo);
    });
  const original = await leer();
  // Reduce la imagen para no saturar localStorage.
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = original;
    });
    const escala = Math.min(1, 640 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * escala);
    canvas.height = Math.round(img.height * escala);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  } catch {
    return original;
  }
}

export const demoApi = {
  modo: 'demo',

  /* ---------------- Autenticación (RF-01, RF-02) ---------------- */
  onAuthChange(cb) {
    oyentes.add(cb);
    const u = sesionActual();
    cb(u ? copia(u) : null);
    return () => oyentes.delete(cb);
  },
  async register({ nombre, apellidos, correo, password, telefono }) {
    await espera();
    const d = getDb();
    const c = correo.trim().toLowerCase();
    if (d.usuarios.some((u) => u.correo === c)) throw new Error('Ya existe una cuenta con ese correo.');
    if (!password || password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
    const u = { id: nuevoId('usr'), nombre, apellidos, correo: c, telefono: telefono || '', rol: 'comprador', estado: 'activo', fecha_registro: ahora() };
    d.usuarios.push(u);
    d.credenciales[c] = password;
    guardar();
    localStorage.setItem(CLAVE_SESION, u.id);
    notificar();
    return copia(u);
  },
  async login(correo, password) {
    await espera();
    const d = getDb();
    const c = correo.trim().toLowerCase();
    const u = d.usuarios.find((x) => x.correo === c);
    if (!u || d.credenciales[c] !== password) throw new Error('Correo o contraseña incorrectos.');
    if (u.estado === 'suspendido') throw new Error('Su cuenta está suspendida. Contacte al administrador.');
    localStorage.setItem(CLAVE_SESION, u.id);
    notificar();
    return copia(u);
  },
  async loginWithGoogle() {
    throw new Error('El acceso con Google está disponible cuando se configura Firebase.');
  },
  async logout() {
    localStorage.removeItem(CLAVE_SESION);
    notificar();
  },
  async resetPassword(correo) {
    await espera();
    const existe = getDb().usuarios.some((u) => u.correo === correo.trim().toLowerCase());
    if (!existe) throw new Error('No hay una cuenta con ese correo.');
    return 'En modo demo no se envían correos. La contraseña de las cuentas de ejemplo es demo1234.';
  },
  async updateProfile(datos) {
    const u = requiereUsuario();
    const d = getDb();
    const real = d.usuarios.find((x) => x.id === u.id);
    Object.assign(real, { nombre: datos.nombre, apellidos: datos.apellidos, telefono: datos.telefono });
    guardar();
    notificar();
    return copia(real);
  },
  async seedCatalogos() {},
  resetDemo() {
    localStorage.removeItem(CLAVE_DB);
    localStorage.removeItem(CLAVE_SESION);
    db = null;
    notificar();
  },

  /* ---------------- Catálogos (RF-13) ---------------- */
  async listCategorias() {
    await espera();
    return copia(getDb().categorias).sort((a, b) => a.nombre.localeCompare(b.nombre));
  },
  async addCategoria({ nombre, descripcion }) {
    requiereRol('administrador');
    const d = getDb();
    if (d.categorias.some((c) => c.nombre.toLowerCase() === nombre.trim().toLowerCase())) throw new Error('Esa categoría ya existe.');
    const c = { id: nuevoId('cat'), nombre: nombre.trim(), descripcion: descripcion || '' };
    d.categorias.push(c);
    guardar();
    return copia(c);
  },
  async deleteCategoria(id) {
    requiereRol('administrador');
    const d = getDb();
    if (d.productos.some((p) => p.id_categoria === id)) throw new Error('No se puede eliminar: hay productos en esta categoría.');
    d.categorias = d.categorias.filter((c) => c.id !== id);
    guardar();
  },
  async listUbicaciones() {
    await espera();
    return copia(getDb().ubicaciones).sort((a, b) => a.canton.localeCompare(b.canton));
  },
  async addUbicacion({ provincia, canton, distrito }) {
    requiereRol('administrador');
    const u = { id: nuevoId('ubi'), provincia: provincia.trim(), canton: canton.trim(), distrito: distrito.trim() };
    getDb().ubicaciones.push(u);
    guardar();
    return copia(u);
  },
  async deleteUbicacion(id) {
    requiereRol('administrador');
    const d = getDb();
    if (d.emprendimientos.some((e) => e.id_ubicacion === id)) throw new Error('No se puede eliminar: hay emprendimientos en esta ubicación.');
    d.ubicaciones = d.ubicaciones.filter((u) => u.id !== id);
    guardar();
  },

  /* ---------------- Usuarios (RF-12) ---------------- */
  async listUsuarios() {
    requiereRol('administrador');
    return copia(getDb().usuarios).sort((a, b) => b.fecha_registro.localeCompare(a.fecha_registro));
  },
  async setUsuarioEstado(id, estado) {
    const admin = requiereRol('administrador');
    if (id === admin.id) throw new Error('No puede suspender su propia cuenta.');
    const u = getDb().usuarios.find((x) => x.id === id);
    u.estado = estado;
    guardar();
  },

  /* ---------------- Emprendimientos (RF-03, RF-12) ---------------- */
  async listEmprendimientos({ estado } = {}) {
    await espera();
    return getDb()
      .emprendimientos.filter((e) => !estado || e.estado === estado)
      .map(enriquecerEmprendimiento)
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  },
  async getEmprendimiento(id) {
    await espera();
    const e = getDb().emprendimientos.find((x) => x.id === id);
    return e ? enriquecerEmprendimiento(e) : null;
  },
  async getMiEmprendimiento() {
    const u = requiereUsuario();
    const e = getDb().emprendimientos.find((x) => x.id_usuario === u.id);
    return e ? enriquecerEmprendimiento(e) : null;
  },
  async createEmprendimiento(datos) {
    const u = requiereUsuario();
    const d = getDb();
    if (d.emprendimientos.some((e) => e.id_usuario === u.id)) throw new Error('Ya tiene un emprendimiento registrado.');
    const e = {
      id: nuevoId('emp'),
      id_usuario: u.id,
      id_ubicacion: datos.id_ubicacion,
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion || '',
      telefono_contacto: datos.telefono_contacto,
      logo_url: datos.logo_url || '',
      estado: 'pendiente',
      fecha_creacion: ahora(),
    };
    d.emprendimientos.push(e);
    guardar();
    return enriquecerEmprendimiento(e);
  },
  async updateEmprendimiento(id, datos) {
    const u = requiereUsuario();
    const e = getDb().emprendimientos.find((x) => x.id === id);
    if (!e || (e.id_usuario !== u.id && u.rol !== 'administrador')) throw new Error('No puede modificar este emprendimiento.');
    for (const k of ['nombre', 'descripcion', 'telefono_contacto', 'id_ubicacion', 'logo_url']) if (k in datos) e[k] = datos[k];
    guardar();
    return enriquecerEmprendimiento(e);
  },
  async setEmprendimientoEstado(id, estado) {
    requiereRol('administrador');
    const d = getDb();
    const e = d.emprendimientos.find((x) => x.id === id);
    e.estado = estado;
    const duenio = d.usuarios.find((x) => x.id === e.id_usuario);
    if (estado === 'aprobado' && duenio && duenio.rol === 'comprador') duenio.rol = 'emprendedor';
    guardar();
    notificar();
  },

  /* ---------------- Productos (RF-04, RF-05) ---------------- */
  async listProductos({ id_emprendimiento, incluirInactivos } = {}) {
    await espera();
    const d = getDb();
    const aprobados = new Set(d.emprendimientos.filter((e) => e.estado === 'aprobado').map((e) => e.id));
    return d.productos
      .filter((p) => (id_emprendimiento ? p.id_emprendimiento === id_emprendimiento : true))
      .filter((p) => incluirInactivos || (p.activo && aprobados.has(p.id_emprendimiento)))
      .map(enriquecerProducto);
  },
  async getProducto(id) {
    await espera();
    const p = getDb().productos.find((x) => x.id === id);
    return p ? enriquecerProducto(p) : null;
  },
  async createProducto(datos) {
    const u = requiereRol('emprendedor', 'administrador');
    const d = getDb();
    const emp = d.emprendimientos.find((e) => e.id_usuario === u.id);
    if (!emp) throw new Error('Primero registre su emprendimiento.');
    const p = {
      id: nuevoId('prd'),
      id_emprendimiento: emp.id,
      id_categoria: datos.id_categoria,
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion || '',
      precio: Number(datos.precio),
      existencias: Number(datos.existencias),
      imagen_url: datos.imagen_url || '',
      activo: datos.activo !== false,
      fecha_publicacion: ahora(),
    };
    if (!(p.precio > 0)) throw new Error('El precio debe ser mayor que 0.');
    if (!(p.existencias >= 0)) throw new Error('Las existencias no pueden ser negativas.');
    d.productos.push(p);
    guardar();
    return enriquecerProducto(p);
  },
  async updateProducto(id, datos) {
    const u = requiereUsuario();
    const d = getDb();
    const p = d.productos.find((x) => x.id === id);
    const emp = p && d.emprendimientos.find((e) => e.id === p.id_emprendimiento);
    if (!p || (emp.id_usuario !== u.id && u.rol !== 'administrador')) throw new Error('No puede modificar este producto.');
    for (const k of ['nombre', 'descripcion', 'id_categoria', 'imagen_url', 'activo']) if (k in datos) p[k] = datos[k];
    if ('precio' in datos) p.precio = Number(datos.precio);
    if ('existencias' in datos) p.existencias = Number(datos.existencias);
    guardar();
    return enriquecerProducto(p);
  },
  async deleteProducto(id) {
    const u = requiereUsuario();
    const d = getDb();
    const p = d.productos.find((x) => x.id === id);
    const emp = p && d.emprendimientos.find((e) => e.id === p.id_emprendimiento);
    if (!p || (emp.id_usuario !== u.id && u.rol !== 'administrador')) throw new Error('No puede eliminar este producto.');
    d.productos = d.productos.filter((x) => x.id !== id);
    d.resenas = d.resenas.filter((r) => r.id_producto !== id);
    guardar();
  },
  async uploadImagen(archivo) {
    requiereUsuario();
    if (!archivo.type.startsWith('image/')) throw new Error('El archivo debe ser una imagen.');
    if (archivo.size > 5 * 1024 * 1024) throw new Error('La imagen no puede superar 5 MB.');
    return imagenADataUrl(archivo);
  },

  /* ---------------- Pedidos (RF-06 a RF-09) ---------------- */
  async createPedidos(items, { metodo_entrega, nota }) {
    const u = requiereUsuario();
    const d = getDb();
    const porId = Object.fromEntries(d.productos.map((p) => [p.id, enriquecerProducto(p)]));
    const errores = validarCarrito(items, porId);
    if (errores.length) throw new Error(errores.join(' '));
    const grupos = agruparCarritoPorEmprendimiento(items, porId);
    const creados = grupos.map((g) => ({
      id: nuevoId('ped'),
      id_comprador: u.id,
      id_emprendimiento: g.id_emprendimiento,
      fecha: ahora(),
      estado: 'pendiente',
      metodo_entrega,
      nota: nota || '',
      total: g.total,
      detalles: g.detalles,
    }));
    for (const it of items) d.productos.find((p) => p.id === it.id_producto).existencias -= it.cantidad;
    d.pedidos.push(...creados);
    guardar();
    return creados.map(enriquecerPedido);
  },
  async listMisPedidos() {
    const u = requiereUsuario();
    return getDb()
      .pedidos.filter((p) => p.id_comprador === u.id)
      .map(enriquecerPedido)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  },
  async listPedidosEmprendimiento(idEmprendimiento) {
    const u = requiereUsuario();
    const d = getDb();
    const emp = d.emprendimientos.find((e) => e.id === idEmprendimiento);
    if (!emp || (emp.id_usuario !== u.id && u.rol !== 'administrador')) throw new Error('No puede ver estos pedidos.');
    return d.pedidos
      .filter((p) => p.id_emprendimiento === idEmprendimiento)
      .map(enriquecerPedido)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  },
  async updatePedidoEstado(id, estado) {
    const u = requiereUsuario();
    const d = getDb();
    const p = d.pedidos.find((x) => x.id === id);
    const emp = p && d.emprendimientos.find((e) => e.id === p.id_emprendimiento);
    const esDuenio = emp && emp.id_usuario === u.id;
    const esComprador = p && p.id_comprador === u.id;
    if (!p || !(esDuenio || (esComprador && estado === 'cancelado' && p.estado === 'pendiente'))) {
      throw new Error('No puede cambiar el estado de este pedido.');
    }
    if (!puedeCambiarEstado(p.estado, estado)) throw new Error(`No se puede pasar de ${p.estado} a ${estado}.`);
    if (estado === 'cancelado') {
      for (const det of p.detalles) {
        const prod = d.productos.find((x) => x.id === det.id_producto);
        if (prod) prod.existencias += det.cantidad;
      }
    }
    p.estado = estado;
    guardar();
    return enriquecerPedido(p);
  },

  /* ---------------- Reseñas (RF-10, RF-12) ---------------- */
  async listResenasProducto(idProducto) {
    await espera();
    return copia(getDb().resenas.filter((r) => r.id_producto === idProducto)).sort((a, b) => b.fecha.localeCompare(a.fecha));
  },
  async puedeResenar(idProducto) {
    const u = sesionActual();
    if (!u) return false;
    const d = getDb();
    return puedeResenar({ pedidos: d.pedidos, resenas: d.resenas, idUsuario: u.id, idProducto });
  },
  async createResena({ id_producto, calificacion, comentario }) {
    const u = requiereUsuario();
    const d = getDb();
    if (!puedeResenar({ pedidos: d.pedidos, resenas: d.resenas, idUsuario: u.id, idProducto: id_producto })) {
      throw new Error('Solo puede calificar productos de pedidos entregados, una vez por producto.');
    }
    const cal = Number(calificacion);
    if (!(cal >= 1 && cal <= 5)) throw new Error('La calificación debe estar entre 1 y 5.');
    const r = { id: nuevoId('res'), id_usuario: u.id, usuario_nombre: `${u.nombre} ${u.apellidos.charAt(0)}.`, id_producto, calificacion: cal, comentario: comentario || '', fecha: ahora() };
    d.resenas.push(r);
    guardar();
    return copia(r);
  },
  async listTodasResenas() {
    requiereRol('administrador');
    const d = getDb();
    return d.resenas
      .map((r) => ({ ...copia(r), producto_nombre: d.productos.find((p) => p.id === r.id_producto)?.nombre || '' }))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  },
  async deleteResena(id) {
    requiereRol('administrador');
    const d = getDb();
    d.resenas = d.resenas.filter((r) => r.id !== id);
    guardar();
  },
};
