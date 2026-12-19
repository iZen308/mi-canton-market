import { Link, useNavigate } from "react-router-dom";
import { EmptyState, SafeImage } from "../../../components/ui";
import { useCart } from "../../../contexts/CartContext";
import { formatCRC } from "../../../lib/format";
import { calcularImpuesto } from "../domain/checkout";

// RF 4a y 4b: agregar, eliminar y calcular el total del carrito.
export const CartPage = () => {
  const { items, setQuantity, remove, clear, total } = useCart();
  const navigate = useNavigate();

  if (!items.length) {
    return (
      <div className="card border-0 shadow-sm">
        <EmptyState icon="🛒" title="Su carrito está vacío" text="Explore el catálogo y agregue productos de los emprendedores de su zona.">
          <Link to="/catalogo" className="btn btn-primary">Ir al catálogo</Link>
        </EmptyState>
      </div>
    );
  }

  const emprendimientos = new Set(items.map((i) => i.id_emprendimiento)).size;

  return (
    <>
      <h1 className="h2 mb-4">Carrito de compras</h1>
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-secondary">
                  <tr><th>Producto</th><th className="text-center">Cantidad</th><th className="text-end">Subtotal</th><th /></tr>
                </thead>
                <tbody>
                  {items.map((i) => (
                    <tr key={i.id_producto}>
                      <td>
                        <div className="d-flex gap-3 align-items-center">
                          <SafeImage src={i.imagen} alt="" className="product-thumb" />
                          <div>
                            <div className="small text-primary">{i.emprendimiento_nombre}</div>
                            <Link to={`/producto/${i.id_producto}`} className="fw-semibold text-body">{i.nombre}</Link>
                            <div className="small text-body-secondary">{formatCRC(i.precio)} c/u</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="input-group input-group-sm qty-group mx-auto">
                          <button className="btn btn-outline-secondary" aria-label={`Menos ${i.nombre}`} onClick={() => setQuantity(i.id_producto, i.cantidad - 1)}>−</button>
                          <input className="form-control text-center" aria-label="Cantidad" value={i.cantidad} readOnly />
                          <button className="btn btn-outline-secondary" aria-label={`Más ${i.nombre}`} onClick={() => setQuantity(i.id_producto, i.cantidad + 1)}>+</button>
                        </div>
                      </td>
                      <td className="text-end fw-semibold text-nowrap">{formatCRC(i.precio * i.cantidad)}</td>
                      <td className="text-end">
                        <button className="btn btn-outline-danger btn-sm" onClick={() => remove(i.id_producto)} aria-label={`Eliminar ${i.nombre}`}>Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <button className="btn btn-link text-danger px-0 mt-2" onClick={clear}>Vaciar carrito</button>
        </div>
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header text-bg-primary py-3"><h2 className="h5 mb-0">Resumen</h2></div>
            <div className="card-body">
              <div className="d-flex justify-content-between"><span>Subtotal</span><span>{formatCRC(total)}</span></div>
              <div className="d-flex justify-content-between text-body-secondary"><span>IVA (13 %)</span><span>{formatCRC(calcularImpuesto(total))}</span></div>
              <div className="d-flex justify-content-between text-body-secondary"><span>Envío</span><span>Se calcula en el pago</span></div>
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-bold"><span>Total estimado</span><span>{formatCRC(total + calcularImpuesto(total))}</span></div>
              {emprendimientos > 1 && (
                <div className="alert alert-info small mt-3 mb-0">Su compra incluye {emprendimientos} emprendimientos: se creará un pedido para cada uno.</div>
              )}
              <button className="btn btn-primary btn-lg w-100 mt-3" onClick={() => navigate("/checkout")}>Continuar al pago</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
