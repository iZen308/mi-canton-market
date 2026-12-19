import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

// Páginas de acceso (ingresar y registro) solo para usuarios sin sesión
export const PublicRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;

  // Con sesión activa: regresa a la página solicitada o al inicio
  if (user) return <Navigate to={location.state?.from?.pathname || "/"} replace />;

  return <Outlet />;
};
