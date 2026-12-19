import { useState } from "react";
import { COLOR_PEDIDO, ETIQUETA_PEDIDO } from "../features/orders/domain/orderStatus";

export function Loading({ text = "Cargando…" }) {
  return (
    <div className="d-flex justify-content-center align-items-center gap-2 py-5 text-body-secondary" role="status">
      <div className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
      {text}
    </div>
  );
}

export function EmptyState({ icon = "📦", title, text, children }) {
  return (
    <div className="text-center py-5">
      <div className="display-6 mb-2" aria-hidden="true">{icon}</div>
      <h2 className="h5">{title}</h2>
      {text && <p className="text-body-secondary mb-0">{text}</p>}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function Stars({ value = 0, count, size = "" }) {
  const full = Math.round(value);
  return (
    <span className={`stars ${size}`} aria-label={`${value} de 5 estrellas`}>
      <span className="text-warning">{"★".repeat(full)}</span>
      <span className="text-body-tertiary">{"★".repeat(5 - full)}</span>
      {count != null && <small className="text-body-secondary ms-1">({count})</small>}
    </span>
  );
}

export function StarPicker({ value, onChange, name = "calificacion" }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-picker" role="radiogroup" aria-label="Calificación">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          name={name}
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} estrellas`}
          className={`btn btn-link p-0 fs-3 text-decoration-none ${n <= (hover || value) ? "text-warning" : "text-body-tertiary"}`}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export function OrderBadge({ estado }) {
  return <span className={`badge text-bg-${COLOR_PEDIDO[estado] || "secondary"}`}>{ETIQUETA_PEDIDO[estado] || estado}</span>;
}

const COLOR_ESTADO = { pendiente: "warning", aprobado: "success", rechazado: "danger", activo: "success", suspendido: "danger" };
const ETIQUETA_ESTADO = { pendiente: "Pendiente", aprobado: "Aprobado", rechazado: "Rechazado", activo: "Activo", suspendido: "Suspendido" };

export function StatusBadge({ estado }) {
  return <span className={`badge text-bg-${COLOR_ESTADO[estado] || "secondary"}`}>{ETIQUETA_ESTADO[estado] || estado}</span>;
}

/** Imagen que muestra un marcador cuando el URL no carga (igual que en el lab-05). */
export function SafeImage({ src, alt, className = "", fallback = "📦" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`image-fallback ${className}`} aria-hidden="true">
        {fallback}
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />;
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <ul className="nav nav-tabs mb-4 flex-nowrap overflow-auto" role="tablist">
      {tabs.map((t) => (
        <li className="nav-item" key={t.id} role="presentation">
          <button
            type="button"
            role="tab"
            aria-selected={active === t.id}
            className={`nav-link text-nowrap ${active === t.id ? "active" : ""}`}
            onClick={() => onChange(t.id)}
          >
            {t.label}
            {t.badge ? <span className="badge rounded-pill text-bg-danger ms-2">{t.badge}</span> : null}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function FieldError({ error }) {
  return error ? <div className="invalid-feedback d-block">{error}</div> : null;
}
