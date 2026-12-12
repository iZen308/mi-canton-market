import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { Cargando, Vacio, useDatos } from '../components/ui.jsx';

export default function Emprendimientos() {
  const { datos, cargando } = useDatos(() => api.listEmprendimientos({ estado: 'aprobado' }));
  return (
    <div className="contenedor py-8">
      <h1 className="text-2xl font-bold">Emprendimientos</h1>
      <p className="mt-1 text-cafe-600">Conoce a las personas detrás de cada producto.</p>
      <div className="mt-6">
        {cargando ? (
          <Cargando />
        ) : datos.length === 0 ? (
          <Vacio titulo="Aún no hay emprendimientos aprobados" />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {datos.map((e) => (
              <Link key={e.id} to={`/emprendimiento/${e.id}`} className="tarjeta overflow-hidden hover:shadow-md">
                <img src={e.logo_url || '/favicon.svg'} alt="" className="aspect-[16/9] w-full object-cover" />
                <div className="p-4">
                  <p className="text-lg font-semibold">{e.nombre}</p>
                  <p className="text-sm text-cafe-600">📍 {e.canton}, {e.distrito} · {e.provincia}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-cafe-700">{e.descripcion}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
