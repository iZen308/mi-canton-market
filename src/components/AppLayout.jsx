import { Link, Outlet } from "react-router-dom";
import { AppNavbar } from "./AppNavbar";
import { MODO } from "../lib/firebase";

export function AppLayout() {
  return (
    <div className="min-vh-100 d-flex flex-column bg-body-tertiary">
      {MODO === "demo" && (
        <div className="bg-dark text-white text-center small py-1 px-2">
          Modo demo: los datos se guardan en este navegador. Cuentas de prueba con contraseña <strong>demo1234</strong>.{" "}
          <Link to="/acerca" className="link-light">Ver cuentas</Link>
        </div>
      )}
      <AppNavbar />
      <main className="container py-4 flex-grow-1">
        <Outlet />
      </main>
      <footer className="border-top bg-white py-3">
        <div className="container d-flex flex-column flex-md-row justify-content-between gap-2 text-body-secondary small">
          <span>Mi Cantón Market · React + Firebase + Bootstrap 5.3.8</span>
          <span>Proyecto ULACIT 16-0587 · <Link to="/acerca">Acerca de</Link></span>
        </div>
      </footer>
    </div>
  );
}
