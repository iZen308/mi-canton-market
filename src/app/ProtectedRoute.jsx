import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

// Solo permite el acceso a usuarios autenticados
export const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Mientras Firebase confirma la sesión se muestra un indicador de carga
  if (loading)
    return (
      <div className="min-vh-50 d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando…</span>
        </div>
      </div>
    );

  // Sin sesión: redirige a /ingresar y recuerda la página solicitada
  if (!user) return <Navigate to="/ingresar" replace state={{ from: location }} />;

  return <Outlet />;
};
