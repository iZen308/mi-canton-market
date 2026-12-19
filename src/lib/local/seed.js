// Datos de ejemplo del modo demo y del botón "Cargar datos de ejemplo" en Firebase.
// Las imágenes son ilustraciones SVG generadas aquí mismo (no dependen de internet).

export function ilustracion(emoji, colorA, colorB) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${colorA}"/><stop offset="1" stop-color="${colorB}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><text x="200" y="185" font-size="120" text-anchor="middle">${emoji}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const hace = (dias, horas = 0) => new Date(Date.now() - dias * 864e5 - horas * 36e5).toISOString();

export const DEMO_PASSWORD = "demo1234";

export const CATEGORIAS = [
  { id: "cat-alimentos", nombre: "Alimentos", descripcion: "Comida casera, panadería y productos del campo" },
  { id: "cat-artesania", nombre: "Artesanía", descripcion: "Piezas hechas a mano por artesanos locales" },
  { id: "cat-cafe", nombre: "Café", descripcion: "Café de altura tostado en la zona" },
  { id: "cat-cuidado", nombre: "Cuidado personal", descripcion: "Jabones, cosmética natural y bienestar" },
  { id: "cat-servicios", nombre: "Servicios", descripcion: "Servicios técnicos y profesionales de la comunidad" },
];

export const UBICACIONES = [
  { id: "ubi-barva", provincia: "Heredia", canton: "Barva", distrito: "San Pablo" },
  { id: "ubi-sanrafael", provincia: "Heredia", canton: "San Rafael", distrito: "Los Ángeles" },
  { id: "ubi-grecia", provincia: "Alajuela", canton: "Grecia", distrito: "Tacares" },
  { id: "ubi-paraiso", provincia: "Cartago", canton: "Paraíso", distrito: "Orosi" },
  { id: "ubi-desamparados", provincia: "San José", canton: "Desamparados", distrito: "San Miguel" },
];

const USUARIOS = [
  { id: "usr-admin", nombre: "Ana", apellidos: "Mora Solís", correo: "admin@demo.cr", telefono: "8800-0001", rol: "administrador", tipo_cuenta: "comprador", estado: "activo", fecha_registro: hace(120) },
  { id: "usr-emp1", nombre: "Rosa", apellidos: "Jiménez Vargas", correo: "emprendedor@demo.cr", telefono: "8800-0002", rol: "emprendedor", tipo_cuenta: "vendedor", estado: "activo", fecha_registro: hace(90) },
  { id: "usr-emp2", nombre: "Luis", apellidos: "Castro Rojas", correo: "luis@demo.cr", telefono: "8800-0003", rol: "emprendedor", tipo_cuenta: "vendedor", estado: "activo", fecha_registro: hace(80) },
  { id: "usr-emp3", nombre: "María", apellidos: "Quesada Brenes", correo: "maria@demo.cr", telefono: "8800-0004", rol: "emprendedor", tipo_cuenta: "vendedor", estado: "activo", fecha_registro: hace(60) },
  {
    id: "usr-comp1", nombre: "Carlos", apellidos: "Araya Méndez", correo: "comprador@demo.cr", telefono: "8800-0005", rol: "comprador", tipo_cuenta: "comprador", estado: "activo", fecha_registro: hace(45),
    direcciones: [
      { id: "dir-casa", alias: "Casa", provincia: "Heredia", canton: "Barva", distrito: "San Pablo", senas: "Del templo católico 200 m norte, casa esquinera con portón verde", telefono: "8800-0005", predeterminada: true },
      { id: "dir-trabajo", alias: "Trabajo", provincia: "Heredia", canton: "Heredia", distrito: "Ulloa", senas: "Zona Franca América, edificio B, recepción", telefono: "8800-0005", predeterminada: false },
    ],
  },
  { id: "usr-comp2", nombre: "Daniela", apellidos: "Pérez Ulate", correo: "daniela@demo.cr", telefono: "8800-0006", rol: "comprador", tipo_cuenta: "vendedor", estado: "activo", fecha_registro: hace(10), direcciones: [] },
];

export const EMPRENDIMIENTOS = [
  { id: "emp-dulce", id_usuario: "usr-emp1", id_ubicacion: "ubi-barva", nombre: "Dulce Barva", descripcion: "Repostería casera con recetas de la abuela: cajetas, tamal asado y pan casero.", telefono_contacto: "8800-0002", correo_contacto: "emprendedor@demo.cr", logo_url: ilustracion("🍰", "#f6d2b8", "#d0643a"), estado: "aprobado", calificacion_prom: 4.5, num_resenas: 2, fecha_creacion: hace(88) },
  { id: "emp-cafe", id_usuario: "usr-emp2", id_ubicacion: "ubi-grecia", nombre: "Café Los Tacares", descripcion: "Café de altura cultivado y tostado por nuestra familia en Tacares de Grecia.", telefono_contacto: "8800-0003", correo_contacto: "luis@demo.cr", logo_url: ilustracion("☕", "#e4cfb4", "#6f4526"), estado: "aprobado", calificacion_prom: 5, num_resenas: 1, fecha_creacion: hace(78) },
  { id: "emp-manos", id_usuario: "usr-emp3", id_ubicacion: "ubi-paraiso", nombre: "Manos de Orosi", descripcion: "Cerámica, tejidos y jabones artesanales del valle de Orosi.", telefono_contacto: "8800-0004", correo_contacto: "maria@demo.cr", logo_url: ilustracion("🏺", "#d5ecdd", "#2f8a57"), estado: "aprobado", calificacion_prom: 0, num_resenas: 0, fecha_creacion: hace(58) },
  { id: "emp-tecno", id_usuario: "usr-comp2", id_ubicacion: "ubi-desamparados", nombre: "TecnoFix Desampa", descripcion: "Reparación de celulares y computadoras a domicilio.", telefono_contacto: "8800-0006", correo_contacto: "daniela@demo.cr", logo_url: ilustracion("🔧", "#dbe4f0", "#4a6fa5"), estado: "pendiente", calificacion_prom: 0, num_resenas: 0, fecha_creacion: hace(2) },
];

const p = (datos) => {
  const emp = EMPRENDIMIENTOS.find((e) => e.id === datos.id_emprendimiento);
  return {
    activo: true,
    estado_aprobacion: "aprobado",
    calificacion_prom: 0,
    num_resenas: 0,
    etiquetas: [],
    envio: { retiro: true, domicilio: true, costo_domicilio: 2000 },
    ...datos,
    id_usuario: emp.id_usuario,
    emprendimiento_nombre: emp.nombre,
    fecha_actualizacion: datos.fecha_creacion,
  };
};

export const PRODUCTOS = [
  p({ id: "prd-cajeta", id_emprendimiento: "emp-dulce", id_categoria: "cat-alimentos", nombre: "Cajeta de coco", sku: "DB-CAJ-12", descripcion: "Cajeta tradicional de coco y leche, caja de 12 unidades.", precio: 3500, existencias: 25, imagenes: [ilustracion("🥥", "#fff1e0", "#f2b880"), ilustracion("📦", "#fbe3c6", "#e0a46b")], etiquetas: ["artesanal", "tradicional", "dulces"], calificacion_prom: 4.5, num_resenas: 2, fecha_creacion: hace(80) }),
  p({ id: "prd-tamal", id_emprendimiento: "emp-dulce", id_categoria: "cat-alimentos", nombre: "Tamal asado", sku: "DB-TAM-01", descripcion: "Tamal asado de maíz, porción familiar para 6 personas.", precio: 4800, existencias: 10, imagenes: [ilustracion("🍮", "#fbe3c6", "#d0643a")], etiquetas: ["tradicional", "sin gluten"], envio: { retiro: true, domicilio: true, costo_domicilio: 1500 }, fecha_creacion: hace(70) }),
  p({ id: "prd-pan", id_emprendimiento: "emp-dulce", id_categoria: "cat-alimentos", nombre: "Pan casero de leña", sku: "DB-PAN-01", descripcion: "Pan dulce horneado en horno de leña los sábados.", precio: 1800, existencias: 30, imagenes: [ilustracion("🍞", "#f7e7cf", "#b97a3d")], etiquetas: ["artesanal", "panadería"], envio: { retiro: true, domicilio: false, costo_domicilio: 0 }, fecha_creacion: hace(20) }),
  p({ id: "prd-cafe-molido", id_emprendimiento: "emp-cafe", id_categoria: "cat-cafe", nombre: "Café molido 500 g", sku: "CT-MOL-500", descripcion: "Tueste medio, notas a chocolate y caña. Molienda para chorreador.", precio: 5200, existencias: 40, imagenes: [ilustracion("☕", "#e9d7c0", "#6f4526"), ilustracion("🌱", "#e4efe0", "#4f7a3a")], etiquetas: ["altura", "tueste medio"], calificacion_prom: 5, num_resenas: 1, envio: { retiro: true, domicilio: true, costo_domicilio: 2500 }, fecha_creacion: hace(75) }),
  p({ id: "prd-cafe-grano", id_emprendimiento: "emp-cafe", id_categoria: "cat-cafe", nombre: "Café en grano 1 kg", sku: "CT-GRA-1K", descripcion: "Grano entero de altura, ideal para moler en casa.", precio: 9500, existencias: 15, imagenes: [ilustracion("🫘", "#e4cfb4", "#4f311c")], etiquetas: ["altura", "grano entero"], envio: { retiro: true, domicilio: true, costo_domicilio: 2500 }, fecha_creacion: hace(40) }),
  p({ id: "prd-chorreador", id_emprendimiento: "emp-cafe", id_categoria: "cat-artesania", nombre: "Chorreador de madera", sku: "CT-CHO-01", descripcion: "Chorreador tradicional en madera de guanacaste con bolsita de tela.", precio: 12000, existencias: 6, imagenes: [ilustracion("🪵", "#efe2cf", "#8a5a32")], etiquetas: ["artesanal", "madera", "regalo"], envio: { retiro: true, domicilio: true, costo_domicilio: 3000 }, fecha_creacion: hace(30) }),
  p({ id: "prd-ceramica", id_emprendimiento: "emp-manos", id_categoria: "cat-artesania", nombre: "Taza de cerámica pintada", sku: "MO-TAZ-300", descripcion: "Taza de 300 ml pintada a mano con motivos de Orosi.", precio: 6500, existencias: 12, imagenes: [ilustracion("🍵", "#d5ecdd", "#2f8a57")], etiquetas: ["artesanal", "regalo", "cerámica"], envio: { retiro: true, domicilio: true, costo_domicilio: 3000 }, fecha_creacion: hace(50) }),
  p({ id: "prd-jabon", id_emprendimiento: "emp-manos", id_categoria: "cat-cuidado", nombre: "Jabón de avena y miel", sku: "MO-JAB-120", descripcion: "Jabón artesanal para piel sensible, barra de 120 g.", precio: 2500, existencias: 50, imagenes: [ilustracion("🧼", "#f4efe2", "#c9b27c")], etiquetas: ["natural", "artesanal"], envio: { retiro: true, domicilio: true, costo_domicilio: 2000 }, fecha_creacion: hace(15) }),
  p({ id: "prd-tejido", id_emprendimiento: "emp-manos", id_categoria: "cat-artesania", nombre: "Bolso tejido a mano", sku: "MO-BOL-01", descripcion: "Bolso en fibra natural tejido por artesanas del valle.", precio: 15000, existencias: 4, imagenes: [ilustracion("👜", "#e2efe6", "#1c5a39")], etiquetas: ["artesanal", "regalo"], envio: { retiro: true, domicilio: true, costo_domicilio: 3000 }, fecha_creacion: hace(5) }),
  p({ id: "prd-velas", id_emprendimiento: "emp-manos", id_categoria: "cat-cuidado", nombre: "Velas aromáticas de café", sku: "MO-VEL-03", descripcion: "Juego de tres velas de cera de soya con aroma a café.", precio: 7000, existencias: 8, imagenes: [ilustracion("🕯️", "#f3e6d6", "#a9774a")], etiquetas: ["natural", "regalo"], estado_aprobacion: "pendiente", fecha_creacion: hace(1) }),
];

function pedido(id, datos, detalles, mensajes = []) {
  const subtotal = detalles.reduce((a, d) => a + d.precio_unitario * d.cantidad, 0);
  const impuesto = Math.round(subtotal * 0.13);
  const emp = EMPRENDIMIENTOS.find((e) => e.id === datos.id_emprendimiento);
  const comprador = USUARIOS.find((u) => u.id === datos.id_comprador);
  const costo_envio = datos.costo_envio || 0;
  const doc = {
    id_compra: `cmp-${id}`,
    comprador_nombre: `${comprador.nombre} ${comprador.apellidos}`,
    comprador_correo: comprador.correo,
    comprador_telefono: comprador.telefono,
    id_duenio: emp.id_usuario,
    emprendimiento_nombre: emp.nombre,
    nota: "",
    direccion: null,
    subtotal,
    impuesto,
    total: subtotal + impuesto + costo_envio,
    productos_ids: detalles.map((d) => d.id_producto),
    fecha_actualizacion: datos.fecha,
    fecha_iso: datos.fecha,
    ...datos,
    costo_envio,
  };
  return {
    doc,
    detalles: Object.fromEntries(detalles.map((d) => [d.id_producto, { ...d, subtotal: d.precio_unitario * d.cantidad }])),
    mensajes: Object.fromEntries(mensajes.map((m, i) => [`msg-${id}-${i}`, { ...m, fecha_iso: m.fecha }])),
  };
}

const casa = USUARIOS[4].direcciones[0];
const pagoTarjeta = (ref) => ({ metodo: "tarjeta", estado: "aprobado", referencia: ref, ultimos4: "4242", marca: "Visa" });
const hist = (...pares) => pares.map(([estado, dias]) => ({ estado, fecha: hace(dias) }));

const PEDIDOS = {
  "ped-1": pedido("ped-1", { id_comprador: "usr-comp1", id_emprendimiento: "emp-dulce", fecha: hace(25), estado: "entregado", metodo_entrega: "retiro", pago: pagoTarjeta("SIM-81QX2A"), historial: hist(["pendiente", 25], ["en_proceso", 24], ["enviado", 23], ["entregado", 23]) }, [
    { id_producto: "prd-cajeta", nombre: "Cajeta de coco", sku: "DB-CAJ-12", cantidad: 1, precio_unitario: 3500 },
    { id_producto: "prd-tamal", nombre: "Tamal asado", sku: "DB-TAM-01", cantidad: 1, precio_unitario: 4800 },
  ]),
  "ped-2": pedido("ped-2", { id_comprador: "usr-comp1", id_emprendimiento: "emp-cafe", fecha: hace(12), estado: "entregado", metodo_entrega: "domicilio", direccion: casa, costo_envio: 2500, nota: "Entregar después de las 5 p. m.", pago: { metodo: "sinpe", estado: "aprobado", referencia: "SIM-5KD0P1", telefono: "8800-0005" }, historial: hist(["pendiente", 12], ["en_proceso", 11], ["enviado", 11], ["entregado", 10]) }, [
    { id_producto: "prd-cafe-molido", nombre: "Café molido 500 g", sku: "CT-MOL-500", cantidad: 2, precio_unitario: 5200 },
  ]),
  "ped-3": pedido("ped-3", { id_comprador: "usr-comp2", id_emprendimiento: "emp-dulce", fecha: hace(6), estado: "entregado", metodo_entrega: "retiro", pago: { metodo: "paypal", estado: "aprobado", referencia: "SIM-PP71ZQ", cuenta: "daniela@demo.cr" }, historial: hist(["pendiente", 6], ["en_proceso", 6], ["enviado", 5], ["entregado", 5]) }, [
    { id_producto: "prd-cajeta", nombre: "Cajeta de coco", sku: "DB-CAJ-12", cantidad: 2, precio_unitario: 3500 },
  ]),
  "ped-4": pedido("ped-4", { id_comprador: "usr-comp1", id_emprendimiento: "emp-dulce", fecha: hace(1), estado: "pendiente", metodo_entrega: "retiro", nota: "Paso a recoger el sábado en la mañana.", pago: pagoTarjeta("SIM-3MW9TC"), historial: hist(["pendiente", 1]) }, [
    { id_producto: "prd-pan", nombre: "Pan casero de leña", sku: "DB-PAN-01", cantidad: 2, precio_unitario: 1800 },
  ], [
    { id_autor: "usr-comp1", autor_nombre: "Carlos Araya", rol: "comprador", texto: "Hola, ¿el pan sale el sábado temprano?", fecha: hace(1) },
    { id_autor: "usr-emp1", autor_nombre: "Rosa Jiménez", rol: "vendedor", texto: "¡Hola Carlos! Sí, a partir de las 7 a. m. lo tenemos listo.", fecha: hace(0, 20) },
  ]),
  "ped-5": pedido("ped-5", { id_comprador: "usr-comp2", id_emprendimiento: "emp-manos", fecha: hace(3), estado: "en_proceso", metodo_entrega: "domicilio", costo_envio: 3000, direccion: { id: "dir-x", alias: "Casa", provincia: "San José", canton: "Desamparados", distrito: "San Miguel", senas: "Frente a la escuela", telefono: "8800-0006" }, pago: pagoTarjeta("SIM-9PL2XW"), historial: hist(["pendiente", 3], ["en_proceso", 2]) }, [
    { id_producto: "prd-ceramica", nombre: "Taza de cerámica pintada", sku: "MO-TAZ-300", cantidad: 1, precio_unitario: 6500 },
    { id_producto: "prd-jabon", nombre: "Jabón de avena y miel", sku: "MO-JAB-120", cantidad: 1, precio_unitario: 2500 },
  ]),
};

const RESENAS = [
  { id: "usr-comp1_prd-cajeta", id_usuario: "usr-comp1", usuario_nombre: "Carlos A.", id_producto: "prd-cajeta", calificacion: 5, comentario: "Igualitas a las que hacía mi abuela. Muy recomendadas.", fecha: hace(23) },
  { id: "usr-comp2_prd-cajeta", id_usuario: "usr-comp2", usuario_nombre: "Daniela P.", id_producto: "prd-cajeta", calificacion: 4, comentario: "Muy ricas, un poco dulces para mi gusto.", fecha: hace(5) },
  { id: "usr-comp1_prd-cafe-molido", id_usuario: "usr-comp1", usuario_nombre: "Carlos A.", id_producto: "prd-cafe-molido", calificacion: 5, comentario: "Excelente aroma, ya es el café de la casa.", fecha: hace(10) },
];

const RESENAS_EMP = [
  { id: "usr-comp1_emp-dulce", id_usuario: "usr-comp1", usuario_nombre: "Carlos A.", id_emprendimiento: "emp-dulce", calificacion: 5, comentario: "Muy amable y puntual con la entrega.", fecha: hace(22) },
  { id: "usr-comp2_emp-dulce", id_usuario: "usr-comp2", usuario_nombre: "Daniela P.", id_emprendimiento: "emp-dulce", calificacion: 4, comentario: "Buena atención por el chat.", fecha: hace(5) },
  { id: "usr-comp1_emp-cafe", id_usuario: "usr-comp1", usuario_nombre: "Carlos A.", id_emprendimiento: "emp-cafe", calificacion: 5, comentario: "El café llegó bien empacado y a tiempo.", fecha: hace(9) },
];

const porId = (lista) => Object.fromEntries(lista.map(({ id, ...resto }) => [id, resto.fecha && !resto.fecha_iso ? { ...resto, fecha_iso: resto.fecha } : resto]));

/** Datos completos para el modo demo. */
export function crearSemilla() {
  const firestore = {
    usuarios: porId(USUARIOS),
    categorias: porId(CATEGORIAS),
    ubicaciones: porId(UBICACIONES),
    emprendimientos: porId(EMPRENDIMIENTOS),
    productos: porId(PRODUCTOS),
    pedidos: Object.fromEntries(Object.entries(PEDIDOS).map(([id, v]) => [id, v.doc])),
    resenas: porId(RESENAS),
    resenas_emprendimientos: porId(RESENAS_EMP),
    mail: {},
  };
  for (const [id, v] of Object.entries(PEDIDOS)) {
    firestore[`pedidos/${id}/detalles`] = v.detalles;
    if (Object.keys(v.mensajes).length) firestore[`pedidos/${id}/mensajes`] = v.mensajes;
  }
  const cuentas = USUARIOS.map((u) => ({ uid: u.id, email: u.correo, password: DEMO_PASSWORD, displayName: `${u.nombre} ${u.apellidos}` }));
  return { firestore, cuentas };
}
