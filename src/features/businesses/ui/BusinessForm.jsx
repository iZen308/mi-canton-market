import { useState } from "react";
import { FieldError, SafeImage } from "../../../components/ui";
import { emptyBusiness, validateBusiness } from "../domain/business";

export function BusinessForm({ business, ubicaciones, onSave, submitText }) {
  const [form, setForm] = useState({ ...emptyBusiness, ...(business || {}) });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const change = ({ target }) => {
    setForm((f) => ({ ...f, [target.name]: target.value }));
    setErrors((e) => ({ ...e, [target.name]: undefined }));
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const result = validateBusiness(form);
    setErrors(result.errors);
    if (!result.isValid) return;
    setSaving(true);
    try {
      await onSave(result.business);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="row g-3">
      <div className="col-md-7">
        <label className="form-label" htmlFor="e-nombre">Nombre comercial</label>
        <input id="e-nombre" name="nombre" className={`form-control ${errors.nombre ? "is-invalid" : ""}`} value={form.nombre} onChange={change} />
        <FieldError error={errors.nombre} />
      </div>
      <div className="col-md-5">
        <label className="form-label" htmlFor="e-ubi">Ubicación</label>
        <select id="e-ubi" name="id_ubicacion" className={`form-select ${errors.id_ubicacion ? "is-invalid" : ""}`} value={form.id_ubicacion} onChange={change}>
          <option value="">Cantón y distrito…</option>
          {ubicaciones.map((u) => <option key={u.id} value={u.id}>{u.canton}, {u.distrito} ({u.provincia})</option>)}
        </select>
        <FieldError error={errors.id_ubicacion} />
      </div>
      <div className="col-12">
        <label className="form-label" htmlFor="e-desc">Descripción</label>
        <textarea id="e-desc" name="descripcion" rows="3" maxLength="500" className={`form-control ${errors.descripcion ? "is-invalid" : ""}`} value={form.descripcion} onChange={change} />
        <FieldError error={errors.descripcion} />
      </div>
      <div className="col-md-6">
        <label className="form-label" htmlFor="e-tel">Teléfono o WhatsApp</label>
        <input id="e-tel" name="telefono_contacto" className={`form-control ${errors.telefono_contacto ? "is-invalid" : ""}`} value={form.telefono_contacto} onChange={change} />
        <FieldError error={errors.telefono_contacto} />
      </div>
      <div className="col-md-6">
        <label className="form-label" htmlFor="e-correo">Correo para avisos de pedidos</label>
        <input id="e-correo" name="correo_contacto" type="email" className={`form-control ${errors.correo_contacto ? "is-invalid" : ""}`} value={form.correo_contacto} onChange={change} />
        <FieldError error={errors.correo_contacto} />
      </div>
      <div className="col-12">
        <label className="form-label" htmlFor="e-logo">URL del logotipo (opcional)</label>
        <div className="d-flex gap-3 align-items-start">
          <input id="e-logo" name="logo_url" type="url" placeholder="https://ejemplo.com/logo.png" className={`form-control ${errors.logo_url ? "is-invalid" : ""}`} value={form.logo_url.startsWith("data:") ? "" : form.logo_url} onChange={change} />
          <div className="image-preview border rounded-3 bg-body-tertiary"><SafeImage src={form.logo_url} alt="Logotipo" fallback="🏪" /></div>
        </div>
        <FieldError error={errors.logo_url} />
      </div>
      <div className="col-12">
        <button className="btn btn-primary" disabled={saving}>{submitText}</button>
      </div>
    </form>
  );
}
