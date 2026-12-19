import { Link } from "react-router-dom";
import { MODO } from "../../lib/firebase";

export function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="auth-page min-vh-100 d-flex align-items-center py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-5">
            <div className="text-center mb-4">
              <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-3">
                <img src="/favicon.svg" alt="" width="44" height="44" />
                <span className="h4 mb-0 fw-bold text-primary">Mi Cantón Market</span>
              </Link>
              <h1 className="h2 mb-1">{title}</h1>
              <p className="text-body-secondary">{subtitle}</p>
            </div>
            {MODO === "demo" && (
              <div className="alert alert-info small">
                <strong>Modo demo.</strong> Cuentas de prueba con contraseña <code>demo1234</code>: comprador@demo.cr, emprendedor@demo.cr y admin@demo.cr.
              </div>
            )}
            <div className="card border-0 shadow-lg">
              <div className="card-body p-4 p-md-5">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
