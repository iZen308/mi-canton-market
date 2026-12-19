import { useNavigate } from "react-router-dom";
import { confirmAction, showError } from "../lib/alert";
import { MODO } from "../lib/firebase";
import { resetLocalAuth } from "../lib/local/localAuth";
import { resetLocalFirestore } from "../lib/local/localFirestore";
import { login, logout } from "../services/authService";

const CUENTAS = [
  ["Comprador", "comprador@demo.cr", "Tiene pedidos entregados, uno pendiente con mensajes y dos direcciones guardadas."],
  ["Emprendedora (Dulce Barva)", "emprendedor@demo.cr", "Atiende pedidos, conversa con compradores, publica productos y ve sus ventas."],
  ["Administradora", "admin@demo.cr", "Aprueba el vendedor TecnoFix y el producto pendiente, y modera reseñas."],
];

export function AboutPage() {
  const navigate = useNavigate();

  const entrar = async (correo) => {
    try {
      await logout();
      await login(correo, "demo1234");
      navigate("/");
    } catch (error) {
      showError(error);
    }
  };

  const restablecer = async () => {
    const r = await confirmAction({ title: "¿Restablecer los datos de ejemplo?", text: "Se perderán los cambios hechos en este navegador.", danger: true, confirmText: "Restablecer" });
    if (!r.isConfirmed) return;
    localStorage.removeItem("mcm_carrito_v2");
    resetLocalFirestore();
    resetLocalAuth();
    window.location.assign("/");
  };

  return (
    <div className="row justify-content-center">
      <div className="col-lg-9">
        <h1 className="h2">Acerca de Mi Cantón Market</h1>
        <p>
          Marketplace web que reúne la oferta de los emprendedores de un cantón y la acerca a los compradores de la zona. Construido con
          React 19, React Router 7, Firebase 13, Bootstrap 5.3.8 (tema Spacelab) y SweetAlert2, con la misma estructura del laboratorio 05 del
          curso 16-0587 Desarrollo de Aplicaciones y Servicios Web (ULACIT).
        </p>
        <p className="text-body-secondary">
          Modo actual: <strong>{MODO === "demo" ? "demo (datos en este navegador)" : "Firebase (datos en la nube)"}</strong>
        </p>

        {MODO === "demo" && (
          <div className="card border-0 shadow-sm">
            <div className="card-header text-bg-primary py-3"><h2 className="h5 mb-0">Cuentas de prueba (contraseña demo1234)</h2></div>
            <ul className="list-group list-group-flush">
              {CUENTAS.map(([rol, correo, nota]) => (
                <li key={correo} className="list-group-item d-md-flex justify-content-between align-items-center gap-3">
                  <div>
                    <div className="fw-semibold">{rol}</div>
                    <div className="small text-body-secondary">{correo} · {nota}</div>
                  </div>
                  <button className="btn btn-outline-primary btn-sm text-nowrap mt-2 mt-md-0" onClick={() => entrar(correo)}>Entrar como {rol.split(" ")[0].toLowerCase()}</button>
                </li>
              ))}
            </ul>
            <div className="card-body border-top">
              <p className="small text-body-secondary">Consejo: abra una segunda pestaña con otra cuenta para ver el chat del pedido en tiempo real.</p>
              <button className="btn btn-outline-danger btn-sm" onClick={restablecer}>Restablecer datos de ejemplo</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
