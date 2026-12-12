import { Link } from 'react-router-dom';
import { formatCRC } from '../lib/format.js';
import { useCart } from '../context/CartContext.jsx';
import { Estrellas } from './ui.jsx';

export default function ProductCard({ producto }) {
  const { agregar } = useCart();
  const agotado = producto.existencias < 1;
  return (
    <article className="tarjeta group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/producto/${producto.id}`} className="relative block aspect-[4/3] overflow-hidden bg-cafe-100">
        {producto.imagen_url && (
          <img src={producto.imagen_url} alt={producto.nombre} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
        )}
        <span className="chip absolute left-3 top-3 bg-white/90 text-cafe-700 shadow-sm">
          📍 {producto.canton}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-monte-600">{producto.emprendimiento_nombre}</p>
        <Link to={`/producto/${producto.id}`} className="font-semibold text-cafe-800 hover:underline">
          {producto.nombre}
        </Link>
        <Estrellas valor={producto.calificacion_prom} total={producto.num_resenas} />
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg font-bold text-cafe-800">{formatCRC(producto.precio)}</span>
          <button className="btn-primario btn-sm" disabled={agotado} onClick={() => agregar(producto)}>
            {agotado ? 'Agotado' : 'Agregar'}
          </button>
        </div>
      </div>
    </article>
  );
}
