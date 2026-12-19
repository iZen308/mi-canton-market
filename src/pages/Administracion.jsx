import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCRC, formatFecha } from '../lib/format.js';
import { MODO } from '../lib/config.js';
import { Aviso, Cargando, EstadoChip, Estrellas, Pestanas, Vacio, useDatos } from '../components/ui.jsx';

// RF-12 y RF-13: panel de administración.
export default function Administracion() {
  const [pestana, setPestana] = useState('emprendimientos');
  const emps = useDatos(() => api.listEmprendimientos());
  const pendientes = emps.datos?.filter((e) => e.estado === 'pendiente').length || 0;

  return (
    <div className="contenedor py-8">
      <h1 className="text-2xl font-bold">Administración</h1>
      <p className="mb-6 mt-1 text-cafe-600">Apruebe emprendimientos, modere contenido y mantenga los catálogos.</p>
      <Pestanas
        activa={pestana}
        onChange={setPestana}
        pestanas={[
          { id: 'emprendimientos', etiqueta: 'Emprendimientos', contador: pendientes },
          { id: 'usuarios', etiqueta: 'Usuarios' },
          { id: 'moderacion', etiqueta: 'Moderación' },
          { id: 'catalogos', etiqueta: 'Categorías y ubicaciones' },
        ]}
      />
      {pestana === 'emprendimientos' && <TabEmprendimientos {...emps} />}
      {pestana === 'usuarios' && <TabUsuarios />}
      {pestana === 'moderacion' && <TabModeracion />}
      {pestana === 'catalogos' && <TabCatalogos />}
    </div>
  );
}

function useAccion(recargar) {
  const [error, setError] = useState('');
  const ejecutar = async (fn) => {
    setError('');
    try {
      await fn();
      recargar?.();
    } catch (e) {
      setError(e.message);
    }
  };
  return [error, ejecutar];
}

function TabEmprendimientos({ datos, cargando, recargar }) {
  const [error, ejecutar] = useAccion(recargar);
  if (cargando) return <Cargando />;
  const orden = { pendiente: 0, aprobado: 1, rechazado: 2 };
  const lista = [...datos].sort((a, b) => orden[a.estado] - orden[b.estado]);
  return (
    <div className="space-y-3">
      <Aviso>{error}</Aviso>
      {lista.map((e) => (
        <div key={e.id} className="tarjeta flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
          <img src={e.logo_url || '/favicon.svg'} alt="" className="h-14 w-14 rounded-xl object-cover" />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-semibold">{e.nombre}</p>
              <EstadoChip estado={e.estado} />
            </div>
            <p className="text-sm text-cafe-600">
              {e.propietario_nombre} · {e.canton}, {e.distrito} · {e.telefono_contacto} · solicitado el {formatFecha(e.fecha_creacion)}
            </p>
            <p className="mt-1 line-clamp-2 text-sm text-cafe-700">{e.descripcion}</p>
          </div>
          <div className="flex gap-2">
            {e.estado !== 'aprobado' && (
              <button className="btn-primario btn-sm" onClick={() => ejecutar(() => api.setEmprendimientoEstado(e.id, 'aprobado'))}>Aprobar</button>
            )}
            {e.estado !== 'rechazado' && (
              <button className="btn-peligro btn-sm" onClick={() => ejecutar(() => api.setEmprendimientoEstado(e.id, 'rechazado'))}>
                {e.estado === 'aprobado' ? 'Suspender' : 'Rechazar'}
              </button>
            )}
          </div>
        </div>
      ))}
      {lista.length === 0 && <Vacio titulo="No hay emprendimientos registrados" />}
    </div>
  );
}

function TabUsuarios() {
  const { usuario } = useAuth();
  const { datos, cargando, recargar } = useDatos(() => api.listUsuarios());
  const [error, ejecutar] = useAccion(recargar);
  if (cargando) return <Cargando />;
  return (
    <div className="space-y-3">
      <Aviso>{error}</Aviso>
      <div className="tarjeta overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-cafe-100 text-xs uppercase text-cafe-600">
            <tr>
              <th className="px-4 py-3">Usuario</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Registro</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cafe-100">
            {datos.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-medium">{u.nombre} {u.apellidos}</p>
                  <p className="text-xs text-cafe-600">{u.correo}</p>
                </td>
                <td className="px-4 py-3 capitalize">{u.rol}</td>
                <td className="px-4 py-3">{formatFecha(u.fecha_registro)}</td>
                <td className="px-4 py-3"><EstadoChip estado={u.estado} /></td>
                <td className="px-4 py-3 text-right">
                  {u.id !== usuario.id &&
                    (u.estado === 'activo' ? (
                      <button className="btn-peligro btn-sm" onClick={() => ejecutar(() => api.setUsuarioEstado(u.id, 'suspendido'))}>Suspender</button>
                    ) : (
                      <button className="btn-secundario btn-sm" onClick={() => ejecutar(() => api.setUsuarioEstado(u.id, 'activo'))}>Reactivar</button>
                    ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TabModeracion() {
  const { datos, cargando, recargar } = useDatos(async () => {
    const [resenas, productos] = await Promise.all([api.listTodasResenas(), api.listProductos({ incluirInactivos: true })]);
    return { resenas, productos };
  });
  const [error, ejecutar] = useAccion(recargar);
  if (cargando) return <Cargando />;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section>
        <h2 className="mb-3 font-bold">Reseñas ({datos.resenas.length})</h2>
        <Aviso>{error}</Aviso>
        <ul className="space-y-2">
          {datos.resenas.map((r) => (
            <li key={r.id} className="tarjeta p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm"><b>{r.usuario_nombre}</b> sobre <Link className="underline" to={`/producto/${r.id_producto}`}>{r.producto_nombre}</Link></p>
                  <Estrellas valor={r.calificacion} />
                </div>
                <button className="btn-peligro btn-sm" onClick={() => window.confirm('¿Eliminar esta reseña?') && ejecutar(() => api.deleteResena(r.id))}>Retirar</button>
              </div>
              {r.comentario && <p className="mt-1 text-sm text-cafe-700">{r.comentario}</p>}
            </li>
          ))}
          {datos.resenas.length === 0 && <p className="text-sm text-cafe-600">No hay reseñas.</p>}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 font-bold">Publicaciones ({datos.productos.length})</h2>
        <ul className="space-y-2">
          {datos.productos.map((p) => (
            <li key={p.id} className="tarjeta flex items-center gap-3 p-3">
              <img src={p.imagen_url || '/favicon.svg'} alt="" className="h-10 w-12 rounded-lg object-cover" />
              <div className="flex-1 text-sm">
                <p className="font-medium">{p.nombre}</p>
                <p className="text-xs text-cafe-600">{p.emprendimiento_nombre} · {formatCRC(p.precio)}</p>
              </div>
              <button className="btn-secundario btn-sm" onClick={() => ejecutar(() => api.updateProducto(p.id, { activo: !p.activo }))}>
                {p.activo ? 'Ocultar' : 'Mostrar'}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function TabCatalogos() {
  const cats = useDatos(() => api.listCategorias());
  const ubis = useDatos(() => api.listUbicaciones());
  const [error, ejecutar] = useAccion(() => {
    cats.recargar();
    ubis.recargar();
  });
  const [cat, setCat] = useState({ nombre: '', descripcion: '' });
  const [ubi, setUbi] = useState({ provincia: '', canton: '', distrito: '' });
  const [carga, setCarga] = useState('');

  if (cats.cargando || ubis.cargando) return <Cargando />;

  return (
    <div className="space-y-4">
      <Aviso>{error}</Aviso>
      <Aviso tipo="exito">{carga}</Aviso>
      {MODO === 'firebase' && cats.datos.length === 0 && (
        <Aviso tipo="info">
          El proyecto de Firebase está vacío.{' '}
          <button
            className="font-semibold underline"
            onClick={() =>
              ejecutar(async () => {
                const r = await api.seedCatalogos();
                setCarga(
                  `Datos de ejemplo cargados: ${r.categorias} categorías, ${r.ubicaciones} ubicaciones, ${r.emprendimientos} emprendimientos y ${r.productos} productos.`,
                );
              })
            }
          >
            Cargar datos de ejemplo (categorías, ubicaciones, emprendimientos y productos)
          </button>
        </Aviso>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="tarjeta p-5">
          <h2 className="font-bold">Categorías</h2>
          <ul className="mt-3 divide-y divide-cafe-100">
            {cats.datos.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-2 text-sm">
                <span><b>{c.nombre}</b> <span className="text-cafe-600">{c.descripcion}</span></span>
                <button className="text-xs text-red-700 hover:underline" onClick={() => ejecutar(() => api.deleteCategoria(c.id))}>Eliminar</button>
              </li>
            ))}
          </ul>
          <form
            className="mt-4 flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              ejecutar(async () => {
                await api.addCategoria(cat);
                setCat({ nombre: '', descripcion: '' });
              });
            }}
          >
            <input className="input" placeholder="Nombre" required value={cat.nombre} onChange={(e) => setCat({ ...cat, nombre: e.target.value })} />
            <input className="input" placeholder="Descripción" value={cat.descripcion} onChange={(e) => setCat({ ...cat, descripcion: e.target.value })} />
            <button className="btn-primario">Agregar</button>
          </form>
        </section>
        <section className="tarjeta p-5">
          <h2 className="font-bold">Ubicaciones</h2>
          <ul className="mt-3 divide-y divide-cafe-100">
            {ubis.datos.map((u) => (
              <li key={u.id} className="flex items-center justify-between py-2 text-sm">
                <span>{u.canton}, {u.distrito} <span className="text-cafe-600">({u.provincia})</span></span>
                <button className="text-xs text-red-700 hover:underline" onClick={() => ejecutar(() => api.deleteUbicacion(u.id))}>Eliminar</button>
              </li>
            ))}
          </ul>
          <form
            className="mt-4 grid gap-2 sm:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault();
              ejecutar(async () => {
                await api.addUbicacion(ubi);
                setUbi({ provincia: '', canton: '', distrito: '' });
              });
            }}
          >
            <input className="input" placeholder="Provincia" required value={ubi.provincia} onChange={(e) => setUbi({ ...ubi, provincia: e.target.value })} />
            <input className="input" placeholder="Cantón" required value={ubi.canton} onChange={(e) => setUbi({ ...ubi, canton: e.target.value })} />
            <input className="input" placeholder="Distrito" required value={ubi.distrito} onChange={(e) => setUbi({ ...ubi, distrito: e.target.value })} />
            <button className="btn-primario">Agregar</button>
          </form>
        </section>
      </div>
    </div>
  );
}
