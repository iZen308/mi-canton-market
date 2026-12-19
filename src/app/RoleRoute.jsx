import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Loading } from "../components/ui";

// Restringe una sección a ciertos roles (por ejemplo, la administración)
export const RoleRoute = ({ roles }) => {
  const { profile } = useAuth();

  if (!profile) return <Loading text="Verificando permisos…" />;
  if (!roles.includes(profile.rol)) return <Navigate to="/" replace />;

  return <Outlet />;
};
