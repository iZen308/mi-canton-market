import { Link } from "react-router-dom";
import { EmptyState } from "../components/ui";

export function NotFoundPage() {
  return (
    <div className="card border-0 shadow-sm">
      <EmptyState icon="🧭" title="Página no encontrada" text="La dirección que buscó no existe o cambió.">
        <Link to="/" className="btn btn-primary">Ir al inicio</Link>
      </EmptyState>
    </div>
  );
}
