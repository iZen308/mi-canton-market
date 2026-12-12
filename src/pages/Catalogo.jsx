import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { filtrarProductos } from '../services/logic.js';
import ProductCard from '../components/ProductCard.jsx';
import { Aviso, Cargando, Vacio, useDatos } from '../components/ui.jsx';

// RF-05: catálogo público con búsqueda y filtros.
export default function Catalogo() {
  const [params, setParams] = useSearchParams();
  const filtros = Object.fromEntries(params.entries());
  const { datos, cargando, error } = useDatos(async () => {
    const [productos, categorias, ubicaciones] = await Promise.all([api.listProductos(), api.listCategorias(), api.listUbicaciones()]);
    return { productos, categorias, cantones: [...new Set(ubicaciones.map((u) => u.canton))].sort() };
  });

  const resultados = useMemo(() => (datos ? filtrarProductos(datos.productos, filtros) : []), [datos, params]); // eslint-disable-line react-hooks/exhaustive-deps

  function cambiar(campo, valor) {
    const nuevos = new URLSearchParams(params);
    if (valor === '' || valor == null) nuevos.delete(campo);
    else nuevos.set(campo, valor);
    setParams(nuevos, { replace: true });
  }

  return (
    <div className="contenedor py-8">
      <h1 className="text-2xl font-bold">Catálogo</h1>
      <p className="mt-1 text-cafe-600">Productos y servicios de emprendedores locales.</p>
      <Aviso>{error}</Aviso>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="tarjeta h-fit space-y-4 p-5 lg:sticky lg:top-24" aria-label="Filtros">
          <div>
            <label className="label" htmlFor="f-texto">Buscar</label>
            <input id="f-texto" className="input" placeholder="Nombre o emprendimiento" value={filtros.texto || ''} onChange={(e) => cambiar('texto', e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="f-cat">Categoría</label>
            <select id="f-cat" className="input" value={filtros.categoria || ''} onChange={(e) => cambiar('categoria', e.target.value)}>
              <option value="">Todas</option>
              {datos?.categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="f-canton">Cantón</label>
            <select id="f-canton" className="input" value={filtros.canton || ''} onChange={(e) => cambiar('canton', e.target.value)}>
              <option value="">Todos</option>
              {datos?.cantones.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <span className="label">Precio (₡)</span>
            <div className="flex gap-2">
              <input className="input" type="number" min="0" placeholder="Mín." aria-label="Precio mínimo" value={filtros.min || ''} onChange={(e) => cambiar('min', e.target.value)} />
              <input className="input" type="number" min="0" placeholder="Máx." aria-label="Precio máximo" value={filtros.max || ''} onChange={(e) => cambiar('max', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="f-orden">Ordenar por</label>
            <select id="f-orden" className="input" value={filtros.orden || 'recientes'} onChange={(e) => cambiar('orden', e.target.value)}>
              <option value="recientes">Más recientes</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
              <option value="calificacion">Mejor calificados</option>
            </select>
          </div>
          {params.toString() && (
            <button className="btn-secundario w-full" onClick={() => setParams({}, { replace: true })}>Limpiar filtros</button>
          )}
        </aside>

        <section>
          {cargando ? (
            <Cargando />
          ) : resultados.length === 0 ? (
            <Vacio titulo="No encontramos productos" texto="Pruebe con otra palabra o quite algunos filtros." />
          ) : (
            <>
              <p className="mb-3 text-sm text-cafe-600">{resultados.length} resultado{resultados.length === 1 ? '' : 's'}</p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {resultados.map((p) => <ProductCard key={p.id} producto={p} />)}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
