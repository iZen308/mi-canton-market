import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ProductCard } from "../../../components/ProductCard";
import { EmptyState, Loading } from "../../../components/ui";
import { useCatalog } from "../../catalog/useCatalog";
import { filtrarProductos } from "../domain/product";

// RF 3a y 3b: búsqueda por palabra clave, categoría, precio y ubicación, con filtros avanzados.
export const CatalogPage = () => {
  const [params, setParams] = useSearchParams();
  const filtros = Object.fromEntries(params.entries());
  const { productos, categorias, cantones, etiquetas, loading, error } = useCatalog();

  const resultados = useMemo(() => filtrarProductos(productos, filtros), [productos, params]); // eslint-disable-line react-hooks/exhaustive-deps

  const cambiar = (campo, valor) => {
    const nuevos = new URLSearchParams(params);
    if (valor === "" || valor == null || valor === false) nuevos.delete(campo);
    else nuevos.set(campo, valor);
    setParams(nuevos, { replace: true });
  };

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1">Catálogo</h1>
          <p className="text-body-secondary mb-0">Productos y servicios de emprendedores locales.</p>
        </div>
        <span className="badge rounded-pill text-bg-primary fs-6">
          {resultados.length} {resultados.length === 1 ? "resultado" : "resultados"}
        </span>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-4">
        <aside className="col-lg-3">
          <div className="card border-0 shadow-sm sticky-lg-top filters-card">
            <div className="card-header text-bg-primary">
              <h2 className="h6 mb-0">Filtros</h2>
            </div>
            <div className="card-body vstack gap-3">
              <div>
                <label className="form-label" htmlFor="f-texto">Palabra clave</label>
                <input id="f-texto" type="search" className="form-control" placeholder="Nombre, etiqueta, SKU…" value={filtros.texto || ""} onChange={(e) => cambiar("texto", e.target.value)} />
              </div>
              <div>
                <label className="form-label" htmlFor="f-cat">Categoría</label>
                <select id="f-cat" className="form-select" value={filtros.categoria || ""} onChange={(e) => cambiar("categoria", e.target.value)}>
                  <option value="">Todas</option>
                  {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label" htmlFor="f-canton">Ubicación (cantón)</label>
                <select id="f-canton" className="form-select" value={filtros.canton || ""} onChange={(e) => cambiar("canton", e.target.value)}>
                  <option value="">Todos</option>
                  {cantones.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <span className="form-label d-block">Precio (₡)</span>
                <div className="input-group">
                  <input className="form-control" type="number" min="0" placeholder="Mín." aria-label="Precio mínimo" value={filtros.min || ""} onChange={(e) => cambiar("min", e.target.value)} />
                  <input className="form-control" type="number" min="0" placeholder="Máx." aria-label="Precio máximo" value={filtros.max || ""} onChange={(e) => cambiar("max", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="form-label" htmlFor="f-etiqueta">Etiqueta</label>
                <select id="f-etiqueta" className="form-select" value={filtros.etiqueta || ""} onChange={(e) => cambiar("etiqueta", e.target.value)}>
                  <option value="">Cualquiera</option>
                  {etiquetas.map((t) => <option key={t} value={t}>#{t}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label" htmlFor="f-estrellas">Calificación mínima</label>
                <select id="f-estrellas" className="form-select" value={filtros.calificacion || ""} onChange={(e) => cambiar("calificacion", e.target.value)}>
                  <option value="">Cualquiera</option>
                  <option value="4">★★★★ o más</option>
                  <option value="3">★★★ o más</option>
                </select>
              </div>
              <div className="form-check form-switch">
                <input id="f-disp" type="checkbox" className="form-check-input" checked={filtros.disponibles === "1"} onChange={(e) => cambiar("disponibles", e.target.checked ? "1" : "")} />
                <label className="form-check-label" htmlFor="f-disp">Solo disponibles</label>
              </div>
              <div className="form-check form-switch">
                <input id="f-dom" type="checkbox" className="form-check-input" checked={filtros.domicilio === "1"} onChange={(e) => cambiar("domicilio", e.target.checked ? "1" : "")} />
                <label className="form-check-label" htmlFor="f-dom">Con envío a domicilio</label>
              </div>
              <div>
                <label className="form-label" htmlFor="f-orden">Ordenar por</label>
                <select id="f-orden" className="form-select" value={filtros.orden || "recientes"} onChange={(e) => cambiar("orden", e.target.value)}>
                  <option value="recientes">Más recientes</option>
                  <option value="precio-asc">Precio: menor a mayor</option>
                  <option value="precio-desc">Precio: mayor a menor</option>
                  <option value="calificacion">Mejor calificados</option>
                  <option value="nombre">Nombre (A-Z)</option>
                </select>
              </div>
              {params.toString() && (
                <button className="btn btn-outline-secondary" onClick={() => setParams({}, { replace: true })}>Limpiar filtros</button>
              )}
            </div>
          </div>
        </aside>

        <section className="col-lg-9">
          {loading ? (
            <Loading />
          ) : resultados.length === 0 ? (
            <div className="card border-0 shadow-sm">
              <EmptyState icon="🔎" title="No encontramos productos" text="Pruebe con otra palabra o quite algunos filtros." />
            </div>
          ) : (
            <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-4">
              {resultados.map((p) => (
                <div className="col" key={p.id}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
};
