import { useState } from "react";
import { FieldError } from "../../../components/ui";
import { PROVINCIAS, emptyAddress, validateAddress } from "../domain/address";

export function AddressForm({ initial, onSave, onCancel, submitText = "Guardar dirección" }) {
  const [form, setForm] = useState({ ...emptyAddress, ...initial });
  const [errors, setErrors] = useState({});

  const change = ({ target }) => {
    const { name, value, type, checked } = target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const submit = async (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    const result = validateAddress(form);
    setErrors(result.errors);
    if (!result.isValid) return;
    await onSave({ ...result.address, id: initial?.id });
  };

  const input = (name, label, props = {}) => (
    <div className={props.col || "col-md-6"}>
      <label className="form-label" htmlFor={`dir-${name}`}>{label}</label>
      <input id={`dir-${name}`} name={name} className={`form-control ${errors[name] ? "is-invalid" : ""}`} value={form[name]} onChange={change} {...props.input} />
      <FieldError error={errors[name]} />
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="row g-3">
      {input("alias", "Nombre de la dirección", { input: { placeholder: "Casa, Trabajo…" } })}
      {input("telefono", "Teléfono de contacto", { input: { placeholder: "8888-8888", type: "tel" } })}
      <div className="col-md-4">
        <label className="form-label" htmlFor="dir-provincia">Provincia</label>
        <select id="dir-provincia" name="provincia" className={`form-select ${errors.provincia ? "is-invalid" : ""}`} value={form.provincia} onChange={change}>
          <option value="">Elija…</option>
          {PROVINCIAS.map((p) => <option key={p}>{p}</option>)}
        </select>
        <FieldError error={errors.provincia} />
      </div>
      {input("canton", "Cantón", { col: "col-md-4" })}
      {input("distrito", "Distrito", { col: "col-md-4" })}
      <div className="col-12">
        <label className="form-label" htmlFor="dir-senas">Otras señas</label>
        <textarea id="dir-senas" name="senas" rows="2" className={`form-control ${errors.senas ? "is-invalid" : ""}`} value={form.senas} onChange={change} />
        <FieldError error={errors.senas} />
      </div>
      <div className="col-12 form-check ms-2">
        <input id="dir-pred" name="predeterminada" type="checkbox" className="form-check-input" checked={form.predeterminada} onChange={change} />
        <label className="form-check-label" htmlFor="dir-pred">Usar como dirección predeterminada</label>
      </div>
      <div className="col-12 d-flex gap-2">
        <button className="btn btn-primary">{submitText}</button>
        {onCancel && <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}
