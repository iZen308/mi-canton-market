// Datos de ejemplo para el modo demo. Las imágenes son ilustraciones SVG generadas aquí mismo.

export function ilustracion(emoji, colorA, colorB) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${colorA}"/><stop offset="1" stop-color="${colorB}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><text x="200" y="185" font-size="120" text-anchor="middle">${emoji}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const hace = (dias) => new Date(Date.now() - dias * 24 * 60 * 60 * 1000).toISOString();

export const DEMO_PASSWORD = 'demo1234';

export function crearSemilla() {
  const ubicaciones = [
    { id: 'ubi-barva', provincia: 'Heredia', canton: 'Barva', distrito: 'San Pablo' },
    { id: 'ubi-sanrafael', provincia: 'Heredia', canton: 'San Rafael', distrito: 'Los Ángeles' },
    { id: 'ubi-grecia', provincia: 'Alajuela', canton: 'Grecia', distrito: 'Tacares' },
    { id: 'ubi-paraiso', provincia: 'Cartago', canton: 'Paraíso', distrito: 'Orosi' },
    { id: 'ubi-desamparados', provincia: 'San José', canton: 'Desamparados', distrito: 'San Miguel' },
  ];

  const categorias = [
    { id: 'cat-alimentos', nombre: 'Alimentos', descripcion: 'Comida casera, panadería y productos del campo' },
    { id: 'cat-artesania', nombre: 'Artesanía', descripcion: 'Piezas hechas a mano por artesanos locales' },
    { id: 'cat-cafe', nombre: 'Café', descripcion: 'Café de altura tostado en la zona' },
    { id: 'cat-cuidado', nombre: 'Cuidado personal', descripcion: 'Jabones, cosmética natural y bienestar' },
    { id: 'cat-servicios', nombre: 'Servicios', descripcion: 'Servicios técnicos y profesionales de la comunidad' },
  ];

  const usuarios = [
    { id: 'usr-admin', nombre: 'Ana', apellidos: 'Mora Solís', correo: 'admin@demo.cr', telefono: '8800-0001', rol: 'administrador', estado: 'activo', fecha_registro: hace(120) },
    { id: 'usr-emp1', nombre: 'Rosa', apellidos: 'Jiménez Vargas', correo: 'emprendedor@demo.cr', telefono: '8800-0002', rol: 'emprendedor', estado: 'activo', fecha_registro: hace(90) },
    { id: 'usr-emp2', nombre: 'Luis', apellidos: 'Castro Rojas', correo: 'luis@demo.cr', telefono: '8800-0003', rol: 'emprendedor', estado: 'activo', fecha_registro: hace(80) },
    { id: 'usr-emp3', nombre: 'María', apellidos: 'Quesada Brenes', correo: 'maria@demo.cr', telefono: '8800-0004', rol: 'emprendedor', estado: 'activo', fecha_registro: hace(60) },
    { id: 'usr-comp1', nombre: 'Carlos', apellidos: 'Araya Méndez', correo: 'comprador@demo.cr', telefono: '8800-0005', rol: 'comprador', estado: 'activo', fecha_registro: hace(45) },
    { id: 'usr-comp2', nombre: 'Daniela', apellidos: 'Pérez Ulate', correo: 'daniela@demo.cr', telefono: '8800-0006', rol: 'comprador', estado: 'activo', fecha_registro: hace(10) },
  ];

  const emprendimientos = [
    { id: 'emp-dulce', id_usuario: 'usr-emp1', id_ubicacion: 'ubi-barva', nombre: 'Dulce Barva', descripcion: 'Repostería casera con recetas de la abuela: cajetas, tamal asado y pan casero.', telefono_contacto: '8800-0002', logo_url: ilustracion('🍰', '#f6d2b8', '#d0643a'), estado: 'aprobado', fecha_creacion: hace(88) },
    { id: 'emp-cafe', id_usuario: 'usr-emp2', id_ubicacion: 'ubi-grecia', nombre: 'Café Los Tacares', descripcion: 'Café de altura cultivado y tostado por nuestra familia en Tacares de Grecia.', telefono_contacto: '8800-0003', logo_url: ilustracion('☕', '#e4cfb4', '#6f4526'), estado: 'aprobado', fecha_creacion: hace(78) },
    { id: 'emp-manos', id_usuario: 'usr-emp3', id_ubicacion: 'ubi-paraiso', nombre: 'Manos de Orosi', descripcion: 'Cerámica, tejidos y jabones artesanales del valle de Orosi.', telefono_contacto: '8800-0004', logo_url: ilustracion('🏺', '#d5ecdd', '#2f8a57'), estado: 'aprobado', fecha_creacion: hace(58) },
    { id: 'emp-tecno', id_usuario: 'usr-comp2', id_ubicacion: 'ubi-desamparados', nombre: 'TecnoFix Desampa', descripcion: 'Reparación de celulares y computadoras a domicilio.', telefono_contacto: '8800-0006', logo_url: ilustracion('🔧', '#dbe4f0', '#4a6fa5'), estado: 'pendiente', fecha_creacion: hace(2) },
  ];

  const base = (p) => ({
    descripcion: '',
    activo: true,
    calificacion_prom: 0,
    num_resenas: 0,
    ...p,
  });

  const productos = [
    base({ id: 'prd-cajeta', id_emprendimiento: 'emp-dulce', id_categoria: 'cat-alimentos', nombre: 'Cajeta de coco', descripcion: 'Cajeta tradicional de coco y leche, caja de 12 unidades.', precio: 3500, existencias: 25, imagen_url: ilustracion('🥥', '#fff1e0', '#f2b880'), fecha_publicacion: hace(80) }),
    base({ id: 'prd-tamal', id_emprendimiento: 'emp-dulce', id_categoria: 'cat-alimentos', nombre: 'Tamal asado', descripcion: 'Tamal asado de maíz, porción familiar para 6 personas.', precio: 4800, existencias: 10, imagen_url: ilustracion('🍮', '#fbe3c6', '#d0643a'), fecha_publicacion: hace(70) }),
    base({ id: 'prd-pan', id_emprendimiento: 'emp-dulce', id_categoria: 'cat-alimentos', nombre: 'Pan casero de leña', descripcion: 'Pan dulce horneado en horno de leña los sábados.', precio: 1800, existencias: 30, imagen_url: ilustracion('🍞', '#f7e7cf', '#b97a3d'), fecha_publicacion: hace(20) }),
    base({ id: 'prd-cafe-molido', id_emprendimiento: 'emp-cafe', id_categoria: 'cat-cafe', nombre: 'Café molido 500 g', descripcion: 'Tueste medio, notas a chocolate y caña. Molienda para chorreador.', precio: 5200, existencias: 40, imagen_url: ilustracion('☕', '#e9d7c0', '#6f4526'), fecha_publicacion: hace(75) }),
    base({ id: 'prd-cafe-grano', id_emprendimiento: 'emp-cafe', id_categoria: 'cat-cafe', nombre: 'Café en grano 1 kg', descripcion: 'Grano entero de altura, ideal para moler en casa.', precio: 9500, existencias: 15, imagen_url: ilustracion('🫘', '#e4cfb4', '#4f311c'), fecha_publicacion: hace(40) }),
    base({ id: 'prd-chorreador', id_emprendimiento: 'emp-cafe', id_categoria: 'cat-artesania', nombre: 'Chorreador de madera', descripcion: 'Chorreador tradicional en madera de guanacaste con bolsita de tela.', precio: 12000, existencias: 6, imagen_url: ilustracion('🪵', '#efe2cf', '#8a5a32'), fecha_publicacion: hace(30) }),
    base({ id: 'prd-ceramica', id_emprendimiento: 'emp-manos', id_categoria: 'cat-artesania', nombre: 'Taza de cerámica pintada', descripcion: 'Taza de 300 ml pintada a mano con motivos de Orosi.', precio: 6500, existencias: 12, imagen_url: ilustracion('🍵', '#d5ecdd', '#2f8a57'), fecha_publicacion: hace(50) }),
    base({ id: 'prd-jabon', id_emprendimiento: 'emp-manos', id_categoria: 'cat-cuidado', nombre: 'Jabón de avena y miel', descripcion: 'Jabón artesanal para piel sensible, barra de 120 g.', precio: 2500, existencias: 50, imagen_url: ilustracion('🧼', '#f4efe2', '#c9b27c'), fecha_publicacion: hace(15) }),
    base({ id: 'prd-tejido', id_emprendimiento: 'emp-manos', id_categoria: 'cat-artesania', nombre: 'Bolso tejido a mano', descripcion: 'Bolso en fibra natural tejido por artesanas del valle.', precio: 15000, existencias: 4, imagen_url: ilustracion('👜', '#e2efe6', '#1c5a39'), fecha_publicacion: hace(5) }),
    base({ id: 'prd-reparacion', id_emprendimiento: 'emp-tecno', id_categoria: 'cat-servicios', nombre: 'Diagnóstico de celular', descripcion: 'Revisión y diagnóstico a domicilio.', precio: 5000, existencias: 99, imagen_url: ilustracion('📱', '#dbe4f0', '#4a6fa5'), fecha_publicacion: hace(2) }),
  ];

  const pedidos = [
    {
      id: 'ped-1', id_comprador: 'usr-comp1', id_emprendimiento: 'emp-dulce', fecha: hace(25), estado: 'entregado', metodo_entrega: 'retiro', nota: '', total: 8300,
      detalles: [
        { id_producto: 'prd-cajeta', nombre: 'Cajeta de coco', cantidad: 1, precio_unitario: 3500, subtotal: 3500 },
        { id_producto: 'prd-tamal', nombre: 'Tamal asado', cantidad: 1, precio_unitario: 4800, subtotal: 4800 },
      ],
    },
    {
      id: 'ped-2', id_comprador: 'usr-comp1', id_emprendimiento: 'emp-cafe', fecha: hace(12), estado: 'entregado', metodo_entrega: 'domicilio', nota: 'Entregar después de las 5 p. m.', total: 10400,
      detalles: [{ id_producto: 'prd-cafe-molido', nombre: 'Café molido 500 g', cantidad: 2, precio_unitario: 5200, subtotal: 10400 }],
    },
    {
      id: 'ped-3', id_comprador: 'usr-comp2', id_emprendimiento: 'emp-dulce', fecha: hace(6), estado: 'entregado', metodo_entrega: 'retiro', nota: '', total: 7000,
      detalles: [{ id_producto: 'prd-cajeta', nombre: 'Cajeta de coco', cantidad: 2, precio_unitario: 3500, subtotal: 7000 }],
    },
    {
      id: 'ped-4', id_comprador: 'usr-comp1', id_emprendimiento: 'emp-dulce', fecha: hace(1), estado: 'pendiente', metodo_entrega: 'domicilio', nota: 'Casa esquinera, portón verde.', total: 3600,
      detalles: [{ id_producto: 'prd-pan', nombre: 'Pan casero de leña', cantidad: 2, precio_unitario: 1800, subtotal: 3600 }],
    },
    {
      id: 'ped-5', id_comprador: 'usr-comp2', id_emprendimiento: 'emp-manos', fecha: hace(3), estado: 'confirmado', metodo_entrega: 'retiro', nota: '', total: 9000,
      detalles: [
        { id_producto: 'prd-ceramica', nombre: 'Taza de cerámica pintada', cantidad: 1, precio_unitario: 6500, subtotal: 6500 },
        { id_producto: 'prd-jabon', nombre: 'Jabón de avena y miel', cantidad: 1, precio_unitario: 2500, subtotal: 2500 },
      ],
    },
  ];

  const resenas = [
    { id: 'res-1', id_usuario: 'usr-comp1', usuario_nombre: 'Carlos A.', id_producto: 'prd-cajeta', calificacion: 5, comentario: 'Igualitas a las que hacía mi abuela. Muy recomendadas.', fecha: hace(23) },
    { id: 'res-2', id_usuario: 'usr-comp2', usuario_nombre: 'Daniela P.', id_producto: 'prd-cajeta', calificacion: 4, comentario: 'Muy ricas, un poco dulces para mi gusto.', fecha: hace(5) },
    { id: 'res-3', id_usuario: 'usr-comp1', usuario_nombre: 'Carlos A.', id_producto: 'prd-cafe-molido', calificacion: 5, comentario: 'Excelente aroma, ya es el café de la casa.', fecha: hace(10) },
  ];

  return { ubicaciones, categorias, usuarios, emprendimientos, productos, pedidos, resenas };
}
