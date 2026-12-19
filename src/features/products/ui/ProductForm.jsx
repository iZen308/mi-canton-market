import { useState } from "react";
import { FieldError, SafeImage } from "../../../components/ui";
import { emptyProduct, isValidImageUrl, productToForm, validateProduct } from "../domain/product";

// Formulario del producto con validación de dominio, igual al del lab-05,
// ampliado con categoría, etiquetas, varias imágenes y opciones de envío (RF 2b a 2d).
export const ProductForm = ({ productToEdit, categorias, onSave, onCancel }) => {
  // El componente se monta de nuevo (key) al elegir otro producto, así el estado inicia limpio.
  const [form, setForm] = useState(() => (productToEdit ? productToForm(productToEdit) : emptyProduct));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async (ev) => {
    ev.preventDefault();
    const result = validateProduct(form);
    setErrors(result.errors);
    if (!result.isValid) return;
    setSaving(true);
    try {
      const ok = await onSave(result.product);
      if (ok !== false && !productToEdit) setForm(emptyProduct);
    } finally {
      setSaving(false);
    }
  };

  const change = ({ target }) => {
    const { name, value, type, checked } = target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const changeEnvio = ({ target }) => {
    const { name, value, type, checked } = target;
    setForm((f) => ({ ...f, envio: { ...f.envio, [name]: type === "checkbox" ? checked : value } }));
    setErrors((e) => ({ ...e, envio: undefined }));
  };

  const setImagen = (i, value) => {
    setForm((f) => ({ ...f, imagenes: f.imagenes.map((u, j) => (j === i ? value : u)) }));
    setErrors((e) => ({ ...e, imagenes: undefined }));
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label" htmlFor="nombre">Nombre</label>
          <input id="nombre" name="nombre" className={`form-control ${errors.nombre ? "is-invalid" : ""}`} value={form.nombre} onChange={change} />
          <FieldError error={errors.nombre} />
        </div>
        <div className="col-md-3">
          <label className="form-label" htmlFor="sku">SKU</label>
          <input id="sku" name="sku" className={`form-control text-uppercase ${errors.sku ? "is-invalid" : ""}`} value={form.sku} onChange={change} />
          <FieldError error={errors.sku} />
        </div>
        <div className="col-md-3">
          <label className="form-label" htmlFor="id_categoria">Categoría</label>
          <select id="id_categoria" name="id_categoria" className={`form-select ${errors.id_categoria ? "is-invalid" : ""}`} value={form.id_categoria} onChange={change}>
            <option value="">Elija una</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
          <FieldError error={errors.id_categoria} />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="precio">Precio (CRC, sin IVA)</label>
          <div className="input-group has-validation">
            <span className="input-group-text">₡</span>
            <input id="precio" name="precio" type="number" min="1" step="1" className={`form-control ${errors.precio ? "is-invalid" : ""}`} value={form.precio} onChange={change} />
          </div>
          <FieldError error={errors.precio} />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="existencias">Disponibilidad (unidades)</label>
          <input id="existencias" name="existencias" type="number" min="0" step="1" className={`form-control ${errors.existencias ? "is-invalid" : ""}`} value={form.existencias} onChange={change} />
          <FieldError error={errors.existencias} />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="etiquetas">Etiquetas</label>
          <input id="etiquetas" name="etiquetas" className="form-control" placeholder="artesanal, regalo, sin gluten" value={form.etiquetas} onChange={change} />
          <div className="form-text">Sepárelas con comas (máximo 10).</div>
        </div>
        <div className="col-12">
          <label className="form-label" htmlFor="descripcion">Descripción detallada</label>
          <textarea id="descripcion" name="descripcion" rows="3" maxLength="500" className={`form-control ${errors.descripcion ? "is-invalid" : ""}`} value={form.descripcion} onChange={change} />
          <div className="d-flex justify-content-between">
            <FieldError error={errors.descripcion} />
            <small className="text-body-secondary ms-auto">{form.descripcion.length}/500</small>
          </div>
        </div>

        <div className="col-12">
          <span className="form-label d-block">Imágenes (URL)</span>
          <div className="vstack gap-2">
            {form.imagenes.map((url, i) => {
              const valor = url.trim();
              return (
                <div className="d-flex gap-2 align-items-center" key={i}>
                  <div className="image-preview border rounded-3 bg-body-tertiary">
                    {valor && isValidImageUrl(valor) ? <SafeImage src={valor} alt={`Imagen ${i + 1}`} /> : <span className="small text-body-secondary text-center px-1">Sin imagen</span>}
                  </div>
                  <input type="url" aria-label={`URL de la imagen ${i + 1}`} placeholder="https://ejemplo.com/imagen.jpg" className={`form-control ${errors.imagenes ? "is-invalid" : ""}`} value={url.startsWith("data:") ? "(ilustración de ejemplo)" : url} disabled={url.startsWith("data:")} onChange={(e) => setImagen(i, e.target.value)} />
                  {form.imagenes.length > 1 && (
                    <button type="button" className="btn btn-outline-danger btn-sm" aria-label={`Quitar imagen ${i + 1}`} onClick={() => setForm((f) => ({ ...f, imagenes: f.imagenes.filter((_, j) => j !== i) }))}>✕</button>
                  )}
                </div>
              );
            })}
          </div>
          <FieldError error={errors.imagenes} />
          {form.imagenes.length < 5 && (
            <button type="button" className="btn btn-link px-0" onClick={() => setForm((f) => ({ ...f, imagenes: [...f.imagenes, ""] }))}>+ Agregar otra imagen</button>
          )}
        </div>

        <div className="col-12">
          <fieldset className="border rounded-3 p-3">
            <legend className="float-none w-auto px-2 fs-6 mb-0">Opciones de envío</legend>
            <div className="d-flex flex-wrap gap-4 align-items-center">
              <div className="form-check">
                <input id="envio-retiro" name="retiro" type="checkbox" className="form-check-input" checked={form.envio.retiro} onChange={changeEnvio} />
                <label className="form-check-label" htmlFor="envio-retiro">Retiro en el local (gratis)</label>
              </div>
              <div className="form-check">
                <input id="envio-domicilio" name="domicilio" type="checkbox" className="form-check-input" checked={form.envio.domicilio} onChange={changeEnvio} />
                <label className="form-check-label" htmlFor="envio-domicilio">Envío a domicilio</label>
              </div>
              {form.envio.domicilio && (
                <div className="input-group input-group-sm envio-costo">
                  <span className="input-group-text">Costo ₡</span>
                  <input name="costo_domicilio" type="number" min="0" step="100" aria-label="Costo de envío a domicilio" className="form-control" value={form.envio.costo_domicilio} onChange={changeEnvio} />
                </div>
              )}
            </div>
            <FieldError error={errors.envio} />
          </fieldset>
        </div>

        <div className="col-12">
          <div className="form-check form-switch">
            <input id="activo" name="activo" type="checkbox" className="form-check-input" checked={form.activo} onChange={change} />
            <label className="form-check-label" htmlFor="activo">Producto activo (visible al aprobarse)</label>
          </div>
        </div>
        <div className="col-12 d-flex gap-2">
          <button className="btn btn-primary" disabled={saving}>{productToEdit ? "Guardar cambios" : "Crear producto"}</button>
          {productToEdit && <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button>}
        </div>
      </div>
    </form>
  );
};
