import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import { Loading, SafeImage, Stars } from "../components/ui";
import { useAuth } from "../contexts/AuthContext";
import { useCatalog } from "../features/catalog/useCatalog";
import { filtrarProductos } from "../features/products/domain/product";

export function HomePage() {
  const { profile } = useAuth();
  const { productos, categorias, emprendimientos, loading } = useCatalog();
  const [texto, setTexto] = useState("");
  const navigate = useNavigate();

  const buscar = (e) => {
    e.preventDefault();
    navigate(`/catalogo?texto=${encodeURIComponent(texto)}`);
  };

  return (
    <>
      <section className="hero-panel rounded-4 p-4 p-md-5 mb-4 text-white shadow-sm">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <span className="badge text-bg-light text-primary mb-3">Hecho en tu cantón</span>
            <h1 className="display-6 fw-bold">
              {profile ? `Hola, ${profile.nombre}. ` : ""}Lo mejor de los emprendedores de tu zona, en un solo lugar.
            </h1>
            <p className="lead mb-4">Compra repostería casera, café de altura, artesanía y servicios a quienes viven cerca de ti.</p>
            <form className="d-flex gap-2" role="search" onSubmit={buscar}>
              <label htmlFor="buscar" className="visually-hidden">Buscar productos</label>
              <input id="buscar" className="form-control form-control-lg" placeholder="Café, cajetas, artesanal…" value={texto} onChange={(e) => setTexto(e.target.value)} />
              <button className="btn btn-light btn-lg text-primary fw-semibold">Buscar</button>
            </form>
          </div>
          <div className="col-lg-5 d-none d-lg-block">
            <div className="row g-2">
              {productos.slice(0, 4).map((p) => (
                <div className="col-6" key={p.id}>
                  <Link to={`/producto/${p.id}`}>
                    <SafeImage src={p.imagenes?.[0]} alt={p.nombre} className="rounded-3 w-100 hero-thumb shadow" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <Loading />
      ) : (
        <>
          <section className="mb-4">
            <h2 className="h5 mb-3">Explora por categoría</h2>
            <div className="d-flex flex-wrap gap-2">
              {categorias.map((c) => (
                <Link key={c.id} to={`/catalogo?categoria=${c.id}`} className="btn btn-outline-primary rounded-pill btn-sm">
                  {c.nombre}
                </Link>
              ))}
            </div>
          </section>

          <section className="mb-5">
            <div className="d-flex justify-content-between align-items-end mb-3">
              <h2 className="h5 mb-0">Recién publicados</h2>
              <Link to="/catalogo">Ver todo el catálogo →</Link>
            </div>
            <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
              {filtrarProductos(productos, { orden: "recientes" }).slice(0, 8).map((p) => (
                <div className="col" key={p.id}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </section>

          <section className="mb-5">
            <h2 className="h5 mb-3">Emprendimientos de la comunidad</h2>
            <div className="row row-cols-1 row-cols-md-3 g-3">
              {emprendimientos.map((e) => (
                <div className="col" key={e.id}>
                  <Link to={`/emprendimiento/${e.id}`} className="card border-0 shadow-sm h-100 text-decoration-none text-body">
                    <div className="card-body d-flex gap-3 align-items-center">
                      <SafeImage src={e.logo_url} alt="" className="business-logo rounded-3" fallback="🏪" />
                      <div>
                        <div className="fw-semibold">{e.nombre}</div>
                        <div className="small text-body-secondary">📍 {e.canton}, {e.distrito}</div>
                        <Stars value={e.calificacion_prom} count={e.num_resenas} size="small" />
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </section>

          <section className="card border-0 shadow-sm">
            <div className="card-body p-4 d-md-flex justify-content-between align-items-center gap-4">
              <div>
                <h2 className="h4">¿Tienes un emprendimiento?</h2>
                <p className="text-body-secondary mb-md-0">Publica tus productos, recibe pedidos con pago, conversa con tus clientes y revisa tus ventas.</p>
              </div>
              <Link to="/vender" className="btn btn-primary btn-lg text-nowrap">Quiero vender</Link>
            </div>
          </section>
        </>
      )}
    </>
  );
}
