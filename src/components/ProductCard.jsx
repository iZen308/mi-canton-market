import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { showSuccess } from "../lib/alert";
import { formatCRC } from "../lib/format";
import { SafeImage, Stars } from "./ui";

export function ProductCard({ product }) {
  const { add } = useCart();
  const agotado = product.existencias < 1;

  return (
    <article className="card h-100 border-0 shadow-sm product-card">
      <Link to={`/producto/${product.id}`} className="position-relative d-block">
        <SafeImage src={product.imagenes?.[0]} alt={product.nombre} className="card-img-top product-card-img" />
        {product.canton && <span className="badge text-bg-light position-absolute top-0 start-0 m-2 shadow-sm">📍 {product.canton}</span>}
        {agotado && <span className="badge text-bg-danger position-absolute top-0 end-0 m-2">Agotado</span>}
      </Link>
      <div className="card-body d-flex flex-column">
        <div className="small text-primary fw-semibold text-uppercase">{product.emprendimiento_nombre}</div>
        <Link to={`/producto/${product.id}`} className="h6 mb-1 text-decoration-none text-body stretched-link-none">
          {product.nombre}
        </Link>
        <Stars value={product.calificacion_prom} count={product.num_resenas} size="small" />
        <div className="mt-1 d-flex flex-wrap gap-1">
          {(product.etiquetas || []).slice(0, 3).map((e) => (
            <span key={e} className="badge rounded-pill text-bg-light border">#{e}</span>
          ))}
        </div>
        <div className="mt-auto pt-3 d-flex justify-content-between align-items-center">
          <span className="fs-5 fw-bold">{formatCRC(product.precio)}</span>
          <button
            className="btn btn-primary btn-sm"
            disabled={agotado}
            onClick={() => {
              add(product);
              showSuccess("Agregado al carrito");
            }}
          >
            Agregar
          </button>
        </div>
      </div>
    </article>
  );
}
