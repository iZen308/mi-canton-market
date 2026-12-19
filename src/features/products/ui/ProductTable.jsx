import { SafeImage, StatusBadge } from "../../../components/ui";
import { formatCRC } from "../../../lib/format";

export const ProductTable = ({ products, onEdit, onDelete, onToggle }) => {
  if (!products.length)
    return (
      <div className="text-center py-5">
        <div className="display-6 mb-2" aria-hidden="true">📦</div>
        <h2 className="h5">No hay productos</h2>
        <p className="text-body-secondary mb-0">Use el formulario para crear el primero.</p>
      </div>
    );

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-secondary">
          <tr>
            <th>Imagen</th>
            <th>Producto</th>
            <th>SKU</th>
            <th className="text-end">Precio</th>
            <th className="text-end">Stock</th>
            <th>Aprobación</th>
            <th>Estado</th>
            <th className="text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td><SafeImage src={product.imagenes?.[0]} alt={`Imagen de ${product.nombre}`} className="product-thumb" /></td>
              <td>
                <div className="fw-semibold">{product.nombre}</div>
                <div className="small text-body-secondary text-truncate description-cell" title={product.descripcion}>
                  {(product.etiquetas || []).map((e) => `#${e}`).join(" ")}
                </div>
              </td>
              <td><code>{product.sku}</code></td>
              <td className="text-end text-nowrap">{formatCRC(product.precio)}</td>
              <td className={`text-end ${product.existencias < 5 ? "text-danger fw-semibold" : ""}`}>{product.existencias}</td>
              <td><StatusBadge estado={product.estado_aprobacion} /></td>
              <td>
                <span className={`badge text-bg-${product.activo ? "success" : "secondary"}`}>{product.activo ? "Activo" : "Inactivo"}</span>
              </td>
              <td>
                <div className="d-flex gap-2 justify-content-center">
                  <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => onEdit(product)}>Editar</button>
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => onToggle(product)}>{product.activo ? "Ocultar" : "Mostrar"}</button>
                  <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => onDelete(product)}>Eliminar</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
