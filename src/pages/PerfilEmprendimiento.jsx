import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { Cargando, Vacio, useDatos } from '../components/ui.jsx';

export default function PerfilEmprendimiento() {
  const { id } = useParams();
  const { datos, cargando } = useDatos(async () => {
    const [emp, productos] = await Promise.all([api.getEmprendimiento(id), api.listProductos({ id_emprendimiento: id })]);
    return { emp, productos };
  }, [id]);

  if (cargando) return <Cargando />;
  const { emp, productos } = datos;
  if (!emp || emp.estado !== 'aprobado') {
    return (
      <div className="contenedor py-10">
        <Vacio titulo="Emprendimiento no disponible">
          <Link to="/emprendimientos" className="btn-primario">Ver emprendimientos</Link>
        </Vacio>
      </div>
    );
  }
  const whatsapp = `https://wa.me/506${emp.telefono_contacto.replace(/\D/g, '')}`;

  return (
    <div className="contenedor py-8">
      <div className="tarjeta flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
        <img src={emp.logo_url || '/favicon.svg'} alt="" className="h-28 w-28 rounded-2xl object-cover" />
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{emp.nombre}</h1>
          <p className="mt-1 text-cafe-600">📍 {emp.distrito}, {emp.canton}, {emp.provincia}</p>
          <p className="mt-3 max-w-2xl text-cafe-700">{emp.descripcion}</p>
        </div>
        <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-secundario">
          Contactar · {emp.telefono_contacto}
        </a>
      </div>
      <h2 className="mb-4 mt-10 text-xl font-bold">Productos ({productos.length})</h2>
      {productos.length === 0 ? (
        <Vacio titulo="Este emprendimiento todavía no publica productos" />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {productos.map((p) => <ProductCard key={p.id} producto={p} />)}
        </div>
      )}
    </div>
  );
}
