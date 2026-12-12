import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { Aviso, Cargando, SelectorImagen, useDatos } from '../components/ui.jsx';

// RF-04: crear y editar productos.
export default function FormularioProducto() {
  const { id } = useParams();
  const esNuevo = id === 'nuevo';
  const navigate = useNavigate();
  const { datos, cargando } = useDatos(async () => {
    const [categorias, producto] = await Promise.all([api.listCategorias(), esNuevo ? null : api.getProducto(id)]);
    return { categorias, producto };
  }, [id]);

  const [f, setF] = useState({ nombre: '', descripcion: '', precio: '', existencias: '', id_categoria: '', imagen_url: '', activo: true });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (datos?.producto) {
      const p = datos.producto;
      setF({ nombre: p.nombre, descripcion: p.descripcion, precio: p.precio, existencias: p.existencias, id_categoria: p.id_categoria, imagen_url: p.imagen_url, activo: p.activo });
    }
  }, [datos]);

  if (cargando) return <Cargando />;

  async function guardar(e) {
    e.preventDefault();
    setEnviando(true);
    setError('');
    try {
      if (esNuevo) await api.createProducto(f);
      else await api.updateProducto(id, f);
      navigate('/panel', { state: { pestana: 'productos' } });
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  const campo = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });

  return (
    <div className="contenedor py-8">
      <div className="mx-auto max-w-2xl">
        <Link to="/panel" className="text-sm font-medium text-cafe-600 hover:underline">← Volver al panel</Link>
        <h1 className="mt-2 text-2xl font-bold">{esNuevo ? 'Nuevo producto' : 'Editar producto'}</h1>
        <form onSubmit={guardar} className="tarjeta mt-6 space-y-4 p-6">
          <div>
            <label className="label" htmlFor="nombre">Nombre</label>
            <input id="nombre" className="input" required maxLength={80} {...campo('nombre')} />
          </div>
          <div>
            <label className="label" htmlFor="descripcion">Descripción</label>
            <textarea id="descripcion" className="input min-h-28" maxLength={500} {...campo('descripcion')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="precio">Precio (₡)</label>
              <input id="precio" type="number" min="1" step="1" className="input" required {...campo('precio')} />
            </div>
            <div>
              <label className="label" htmlFor="existencias">Existencias</label>
              <input id="existencias" type="number" min="0" step="1" className="input" required {...campo('existencias')} />
            </div>
            <div>
              <label className="label" htmlFor="categoria">Categoría</label>
              <select id="categoria" className="input" required {...campo('id_categoria')}>
                <option value="">Elija una</option>
                {datos.categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>
          </div>
          <SelectorImagen etiqueta="Fotografía del producto" valor={f.imagen_url} onChange={(url) => setF({ ...f, imagen_url: url })} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-monte-600" checked={f.activo} onChange={(e) => setF({ ...f, activo: e.target.checked })} />
            Visible en el catálogo
          </label>
          <Aviso>{error}</Aviso>
          <div className="flex gap-2">
            <button className="btn-primario" disabled={enviando}>{enviando ? 'Guardando…' : esNuevo ? 'Publicar producto' : 'Guardar cambios'}</button>
            <Link to="/panel" className="btn-secundario">Cancelar</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
