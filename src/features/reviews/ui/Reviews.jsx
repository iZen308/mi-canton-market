import { useState } from "react";
import { StarPicker, Stars } from "../../../components/ui";
import { showError, showSuccess } from "../../../lib/alert";
import { formatFecha } from "../../../lib/format";

export function ReviewList({ reviews, emptyText = "Todavía no hay reseñas." }) {
  if (!reviews?.length) return <p className="text-body-secondary">{emptyText}</p>;
  return (
    <ul className="list-group list-group-flush">
      {reviews.map((r) => (
        <li key={r.id} className="list-group-item px-0">
          <div className="d-flex justify-content-between">
            <strong>{r.usuario_nombre}</strong>
            <small className="text-body-secondary">{formatFecha(r.fecha_iso || r.fecha)}</small>
          </div>
          <Stars value={r.calificacion} size="small" />
          {r.comentario && <p className="mb-0 mt-1">{r.comentario}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Formulario para calificar de 1 a 5 y comentar (RF 7a). */
export function ReviewForm({ title, onSubmit }) {
  const [calificacion, setCalificacion] = useState(5);
  const [comentario, setComentario] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (ev) => {
    ev.preventDefault();
    setSending(true);
    try {
      await onSubmit({ calificacion, comentario });
      setComentario("");
      await showSuccess("¡Gracias por su reseña!");
    } catch (error) {
      showError(error);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="border rounded-3 p-3 bg-body-tertiary mb-3">
      <p className="fw-semibold mb-1">{title}</p>
      <StarPicker value={calificacion} onChange={setCalificacion} />
      <label className="form-label mt-2" htmlFor={`comentario-${title}`}>Comentario (opcional)</label>
      <textarea id={`comentario-${title}`} className="form-control" rows="2" maxLength="500" value={comentario} onChange={(e) => setComentario(e.target.value)} />
      <button className="btn btn-primary btn-sm mt-2" disabled={sending}>Publicar reseña</button>
    </form>
  );
}
