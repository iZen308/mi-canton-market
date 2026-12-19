import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EmptyState, Loading, SafeImage, Stars } from "../../../components/ui";
import { useAuth } from "../../../contexts/AuthContext";
import { useCart } from "../../../contexts/CartContext";
import { showSuccess } from "../../../lib/alert";
import { formatCRC } from "../../../lib/format";
import { useSubscription } from "../../../lib/useSubscription";
import { useCatalog } from "../../catalog/useCatalog";
import { orderRepository } from "../../orders/repository/orderRepository";
import { puedeResenarProducto } from "../../reviews/domain/review";
import { reviewRepository } from "../../reviews/repository/reviewRepository";
import { ReviewForm, ReviewList } from "../../reviews/ui/Reviews";

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { add } = useCart();
  const { productos, emprendimientos, loading } = useCatalog();
  const [cantidad, setCantidad] = useState(1);
  const [foto, setFoto] = useState(0);

  const reviews = useSubscription((ok, err) => reviewRepository.subscribeByProduct(id, ok, err), [id]);
  const myOrders = useSubscription(user ? (ok, err) => orderRepository.subscribeByBuyer(user.uid, ok, err) : null, [user?.uid]);

  if (loading) return <Loading />;
  const product = productos.find((p) => p.id === id);
  if (!product) {
    return (
      <div className="card border-0 shadow-sm">
        <EmptyState icon="🔎" title="Producto no disponible" text="Es posible que el emprendedor lo haya retirado o que esté pendiente de aprobación.">
          <Link to="/catalogo" className="btn btn-primary">Volver al catálogo</Link>
        </EmptyState>
      </div>
    );
  }

  const business = emprendimientos.find((e) => e.id === product.id_emprendimiento);
  const imagenes = product.imagenes?.length ? product.imagenes : [""];
  const agotado = product.existencias < 1;
  const puede =
    profile && myOrders.data && reviews.data &&
    puedeResenarProducto({ pedidos: myOrders.data, resenas: reviews.data, idUsuario: profile.id, idProducto: id });

  return (
    <>
      <button className="btn btn-link px-0 mb-3" onClick={() => navigate(-1)}>← Volver</button>
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm overflow-hidden">
            <SafeImage src={imagenes[foto]} alt={product.nombre} className="detail-img" />
          </div>
          {imagenes.length > 1 && (
            <div className="d-flex gap-2 mt-2" aria-label="Galería de imágenes">
              {imagenes.map((url, i) => (
                <button key={url + i} type="button" className={`btn p-0 border ${i === foto ? "border-primary border-2" : ""}`} onClick={() => setFoto(i)} aria-label={`Ver imagen ${i + 1}`}>
                  <SafeImage src={url} alt="" className="product-thumb" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="col-lg-6">
          <Link to={`/emprendimiento/${product.id_emprendimiento}`} className="text-uppercase fw-semibold small text-decoration-none">
            {product.emprendimiento_nombre}
          </Link>
          <h1 className="h2 mt-1">{product.nombre}</h1>
          <div className="d-flex flex-wrap align-items-center gap-3 text-body-secondary small">
            <Stars value={product.calificacion_prom} count={product.num_resenas} />
            <span>📍 {product.canton}, {product.distrito}</span>
            <span className="badge text-bg-secondary">{product.categoria_nombre}</span>
            <code>{product.sku}</code>
          </div>
          <p className="display-6 fw-bold my-3">{formatCRC(product.precio)}</p>
          <p className="text-body-secondary small mt-n2">+ IVA (13 %) al pagar</p>
          <p style={{ whiteSpace: "pre-line" }}>{product.descripcion}</p>
          <div className="d-flex flex-wrap gap-1 mb-3">
            {(product.etiquetas || []).map((e) => (
              <Link key={e} to={`/catalogo?etiqueta=${encodeURIComponent(e)}`} className="badge rounded-pill text-bg-light border text-decoration-none">#{e}</Link>
            ))}
          </div>

          <ul className="list-group mb-3">
            <li className="list-group-item d-flex justify-content-between">
              <span>Disponibilidad</span>
              <strong className={agotado ? "text-danger" : "text-success"}>{agotado ? "Agotado" : `${product.existencias} unidades`}</strong>
            </li>
            <li className="list-group-item d-flex justify-content-between">
              <span>Retiro en el local</span>
              <strong>{product.envio?.retiro ? "Gratis" : "No disponible"}</strong>
            </li>
            <li className="list-group-item d-flex justify-content-between">
              <span>Envío a domicilio</span>
              <strong>{product.envio?.domicilio ? formatCRC(product.envio.costo_domicilio) : "No disponible"}</strong>
            </li>
          </ul>

          {!agotado && (
            <div className="d-flex gap-2 align-items-center">
              <div className="input-group qty-group">
                <button className="btn btn-outline-secondary" type="button" aria-label="Menos" onClick={() => setCantidad(Math.max(1, cantidad - 1))}>−</button>
                <input className="form-control text-center" aria-label="Cantidad" value={cantidad} readOnly />
                <button className="btn btn-outline-secondary" type="button" aria-label="Más" onClick={() => setCantidad(Math.min(product.existencias, cantidad + 1))}>+</button>
              </div>
              <button
                className="btn btn-primary btn-lg"
                onClick={() => {
                  add(product, cantidad);
                  showSuccess("Agregado al carrito");
                }}
              >
                Agregar al carrito
              </button>
            </div>
          )}

          {business && (
            <div className="card border-0 bg-body-tertiary mt-4">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <div className="small text-body-secondary">Vendido por</div>
                  <Link to={`/emprendimiento/${business.id}`} className="fw-semibold">{business.nombre}</Link>
                  <div><Stars value={business.calificacion_prom} count={business.num_resenas} size="small" /></div>
                </div>
                <Link to={`/emprendimiento/${business.id}`} className="btn btn-outline-primary btn-sm">Ver perfil</Link>
              </div>
            </div>
          )}
        </div>
      </div>

      <section className="card border-0 shadow-sm mt-4">
        <div className="card-header text-bg-primary py-3">
          <h2 className="h5 mb-0">Reseñas del producto</h2>
        </div>
        <div className="card-body">
          {puede && <ReviewForm title="Ya recibió este producto. ¿Qué le pareció?" onSubmit={(data) => reviewRepository.createForProduct(profile, id, data)} />}
          {reviews.loading ? <Loading /> : <ReviewList reviews={reviews.data} emptyText="Este producto aún no tiene reseñas." />}
        </div>
      </section>
    </>
  );
};
