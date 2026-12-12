import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { formatCRC, formatFecha } from '../lib/format.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Aviso, Cargando, Estrellas, SelectorEstrellas, Vacio, useDatos } from '../components/ui.jsx';

export default function DetalleProducto() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agregar } = useCart();
  const { usuario } = useAuth();
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  const { datos, cargando, recargar } = useDatos(async () => {
    const [producto, resenas, puede] = await Promise.all([api.getProducto(id), api.listResenasProducto(id), api.puedeResenar(id)]);
    return { producto, resenas, puede };
  }, [id, usuario?.id]);

  if (cargando) return <Cargando />;
  const { producto, resenas, puede } = datos;
  if (!producto) {
    return (
      <div className="contenedor py-10">
        <Vacio titulo="Producto no encontrado" texto="Es posible que el emprendedor lo haya retirado.">
          <Link to="/catalogo" className="btn-primario">Volver al catálogo</Link>
        </Vacio>
      </div>
    );
  }

  const agotado = producto.existencias < 1;

  return (
    <div className="contenedor py-8">
      <button onClick={() => navigate(-1)} className="mb-4 text-sm font-medium text-cafe-600 hover:underline">← Volver</button>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-cafe-100 bg-cafe-100">
          {producto.imagen_url && <img src={producto.imagen_url} alt={producto.nombre} className="aspect-[4/3] w-full object-cover" />}
        </div>
        <div>
          <Link to={`/emprendimiento/${producto.id_emprendimiento}`} className="text-sm font-semibold uppercase tracking-wide text-monte-600 hover:underline">
            {producto.emprendimiento_nombre}
          </Link>
          <h1 className="mt-1 text-3xl font-bold">{producto.nombre}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-cafe-600">
            <Estrellas valor={producto.calificacion_prom} total={producto.num_resenas} />
            <span>📍 {producto.canton}, {producto.distrito}</span>
            <span className="chip bg-cafe-100 text-cafe-700">{producto.categoria_nombre}</span>
          </div>
          <p className="mt-5 text-3xl font-extrabold">{formatCRC(producto.precio)}</p>
          <p className="mt-4 whitespace-pre-line text-cafe-700">{producto.descripcion}</p>
          <p className={`mt-4 text-sm font-medium ${agotado ? 'text-red-700' : 'text-monte-700'}`}>
            {agotado ? 'Agotado por ahora' : `${producto.existencias} disponibles`}
          </p>

          {!agotado && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-xl border border-cafe-200 bg-white">
                <button className="px-3 py-2 text-lg" aria-label="Menos" onClick={() => setCantidad(Math.max(1, cantidad - 1))}>−</button>
                <span className="w-10 text-center font-semibold" aria-live="polite">{cantidad}</span>
                <button className="px-3 py-2 text-lg" aria-label="Más" onClick={() => setCantidad(Math.min(producto.existencias, cantidad + 1))}>+</button>
              </div>
              <button
                className="btn-primario px-6 py-3"
                onClick={() => {
                  agregar(producto, cantidad);
                  setAgregado(true);
                }}
              >
                Agregar al carrito
              </button>
            </div>
          )}
          {agregado && (
            <div className="mt-4">
              <Aviso tipo="exito">
                Agregado al carrito. <Link to="/carrito" className="font-semibold underline">Ir al carrito</Link>
              </Aviso>
            </div>
          )}
        </div>
      </div>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-xl font-bold">Reseñas</h2>
        {puede && <FormularioResena idProducto={id} alGuardar={recargar} />}
        {resenas.length === 0 ? (
          <p className="mt-3 text-cafe-600">Este producto aún no tiene reseñas.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {resenas.map((r) => (
              <li key={r.id} className="tarjeta p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{r.usuario_nombre}</span>
                  <span className="text-xs text-cafe-600">{formatFecha(r.fecha)}</span>
                </div>
                <Estrellas valor={r.calificacion} />
                {r.comentario && <p className="mt-1 text-cafe-700">{r.comentario}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

// RF-10: calificación de 1 a 5 y comentario.
function FormularioResena({ idProducto, alGuardar }) {
  const [calificacion, setCalificacion] = useState(5);
  const [comentario, setComentario] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    setError('');
    try {
      await api.createResena({ id_producto: idProducto, calificacion, comentario });
      alGuardar();
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="tarjeta mt-4 space-y-3 p-5">
      <p className="font-semibold">Ya recibiste este producto. ¿Qué te pareció?</p>
      <SelectorEstrellas valor={calificacion} onChange={setCalificacion} />
      <label className="label" htmlFor="comentario">Comentario (opcional)</label>
      <textarea id="comentario" className="input min-h-24" maxLength={500} value={comentario} onChange={(e) => setComentario(e.target.value)} />
      <Aviso>{error}</Aviso>
      <button className="btn-primario" disabled={enviando}>Publicar reseña</button>
    </form>
  );
}
