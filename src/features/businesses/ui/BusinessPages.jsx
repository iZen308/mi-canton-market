import { Link, useParams } from "react-router-dom";
import { ProductCard } from "../../../components/ProductCard";
import { EmptyState, Loading, SafeImage, Stars } from "../../../components/ui";
import { useAuth } from "../../../contexts/AuthContext";
import { useSubscription } from "../../../lib/useSubscription";
import { useCatalog } from "../../catalog/useCatalog";
import { orderRepository } from "../../orders/repository/orderRepository";
import { puedeResenarEmprendimiento } from "../../reviews/domain/review";
import { reviewRepository } from "../../reviews/repository/reviewRepository";
import { ReviewForm, ReviewList } from "../../reviews/ui/Reviews";

export const BusinessListPage = () => {
  const { emprendimientos, loading } = useCatalog({ includeProducts: false });
  return (
    <>
      <h1 className="h2 mb-1">Emprendimientos</h1>
      <p className="text-body-secondary mb-4">Conozca a las personas detrás de cada producto.</p>
      {loading ? (
        <Loading />
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {emprendimientos.map((e) => (
            <div className="col" key={e.id}>
              <Link to={`/emprendimiento/${e.id}`} className="card border-0 shadow-sm h-100 text-decoration-none text-body product-card">
                <SafeImage src={e.logo_url} alt="" className="card-img-top product-card-img" fallback="🏪" />
                <div className="card-body">
                  <h2 className="h5 mb-1">{e.nombre}</h2>
                  <div className="small text-body-secondary">📍 {e.canton}, {e.distrito} · {e.provincia}</div>
                  <Stars value={e.calificacion_prom} count={e.num_resenas} size="small" />
                  <p className="small mt-2 mb-0 text-truncate-2">{e.descripcion}</p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

// Perfil público del vendedor con su calificación promedio y comentarios (RF 7b).
export const BusinessProfilePage = () => {
  const { id } = useParams();
  const { user, profile } = useAuth();
  const { emprendimientos, productos, loading } = useCatalog();
  const reviews = useSubscription((ok, err) => reviewRepository.subscribeByBusiness(id, ok, err), [id]);
  const myOrders = useSubscription(user ? (ok, err) => orderRepository.subscribeByBuyer(user.uid, ok, err) : null, [user?.uid]);

  if (loading) return <Loading />;
  const business = emprendimientos.find((e) => e.id === id);
  if (!business) {
    return (
      <div className="card border-0 shadow-sm">
        <EmptyState icon="🏪" title="Emprendimiento no disponible">
          <Link to="/emprendimientos" className="btn btn-primary">Ver emprendimientos</Link>
        </EmptyState>
      </div>
    );
  }
  const suyos = productos.filter((p) => p.id_emprendimiento === id);
  const whatsapp = `https://wa.me/506${business.telefono_contacto.replace(/\D/g, "")}`;
  const puede =
    profile && myOrders.data && reviews.data &&
    puedeResenarEmprendimiento({ pedidos: myOrders.data, resenas: reviews.data, idUsuario: profile.id, idEmprendimiento: id });

  return (
    <>
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4 d-md-flex gap-4 align-items-center">
          <SafeImage src={business.logo_url} alt="" className="business-logo-lg rounded-4 mb-3 mb-md-0" fallback="🏪" />
          <div className="flex-grow-1">
            <h1 className="h2 mb-1">{business.nombre}</h1>
            <div className="text-body-secondary">📍 {business.distrito}, {business.canton}, {business.provincia}</div>
            <div className="my-1"><Stars value={business.calificacion_prom} count={business.num_resenas} /> <span className="small text-body-secondary">calificación del vendedor</span></div>
            <p className="mb-0">{business.descripcion}</p>
          </div>
          <a href={whatsapp} target="_blank" rel="noreferrer" className="btn btn-outline-success mt-3 mt-md-0 text-nowrap">WhatsApp · {business.telefono_contacto}</a>
        </div>
      </div>

      <h2 className="h4 mb-3">Productos ({suyos.length})</h2>
      {suyos.length === 0 ? (
        <div className="card border-0 shadow-sm mb-4"><EmptyState title="Este emprendimiento todavía no publica productos" /></div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4 mb-4">
          {suyos.map((p) => <div className="col" key={p.id}><ProductCard product={p} /></div>)}
        </div>
      )}

      <section className="card border-0 shadow-sm">
        <div className="card-header text-bg-primary py-3">
          <h2 className="h5 mb-0">Reseñas del vendedor</h2>
        </div>
        <div className="card-body">
          {puede && <ReviewForm title={`¿Cómo fue su experiencia con ${business.nombre}?`} onSubmit={(data) => reviewRepository.createForBusiness(profile, id, data)} />}
          {reviews.loading ? <Loading /> : <ReviewList reviews={reviews.data} emptyText="Este vendedor aún no tiene reseñas." />}
        </div>
      </section>
    </>
  );
};
