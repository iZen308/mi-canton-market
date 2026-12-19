import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { showError, showSuccess } from "../lib/alert";
import { logout } from "../services/authService";

export function AppNavbar() {
  const { user, profile, isAdmin, isSeller } = useAuth();
  const { units } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    try {
      await logout();
      setOpen(false);
      await showSuccess("Sesión cerrada");
      navigate("/");
    } catch (error) {
      showError(error, "No fue posible cerrar la sesión.");
    }
  }

  const navClass = ({ isActive }) => `nav-link text-nowrap${isActive ? " active fw-semibold" : ""}`;
  const close = () => setOpen(false);

  return (
    <nav className="navbar navbar-expand-xl bg-primary navbar-dark shadow-sm sticky-top">
      <div className="container">
        <NavLink className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/" onClick={close}>
          <img src="/favicon.svg" alt="" width="30" height="30" />
          Mi Cantón Market
        </NavLink>
        <button className="navbar-toggler" type="button" aria-controls="mainNavigation" aria-expanded={open} aria-label="Abrir navegación" onClick={() => setOpen(!open)}>
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse ${open ? "show" : ""}`} id="mainNavigation">
          <ul className="navbar-nav me-auto mb-2 mb-xl-0">
            <li className="nav-item"><NavLink className={navClass} to="/catalogo" onClick={close}>Catálogo</NavLink></li>
            <li className="nav-item"><NavLink className={navClass} to="/emprendimientos" onClick={close}>Emprendimientos</NavLink></li>
            {user && <li className="nav-item"><NavLink className={navClass} to="/mis-pedidos" onClick={close}>Mis pedidos</NavLink></li>}
            {user && <li className="nav-item"><NavLink className={navClass} to="/vender" onClick={close}>{isSeller ? "Mi panel de ventas" : "Vender"}</NavLink></li>}
            {isAdmin && <li className="nav-item"><NavLink className={navClass} to="/admin" onClick={close}>Administración</NavLink></li>}
          </ul>
          <div className="d-flex align-items-xl-center gap-2 flex-column flex-xl-row text-nowrap">
            <Link to="/carrito" className="btn btn-light btn-sm position-relative" onClick={close} aria-label={`Carrito, ${units} productos`}>
              🛒 Carrito
              {units > 0 && <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">{units}</span>}
            </Link>
            {user ? (
              <>
                <NavLink className="btn btn-outline-light btn-sm" to="/correos" onClick={close}>✉️ Correos</NavLink>
                <NavLink className="navbar-text text-white small text-truncate user-email text-decoration-none" to="/perfil" title={user.email} onClick={close}>
                  {profile?.nombre || user.displayName || user.email}
                </NavLink>
                <button className="btn btn-outline-light btn-sm" type="button" onClick={handleLogout}>Cerrar sesión</button>
              </>
            ) : (
              <Link className="btn btn-light btn-sm fw-semibold" to="/ingresar" onClick={close}>Ingresar</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
