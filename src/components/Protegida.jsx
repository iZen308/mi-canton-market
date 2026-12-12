import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Cargando } from './ui.jsx';

/** Restringe una ruta a usuarios autenticados y, opcionalmente, a ciertos roles. */
export default function Protegida({ roles, children }) {
  const { usuario, cargando } = useAuth();
  const location = useLocation();
  if (cargando) return <Cargando />;
  if (!usuario) return <Navigate to="/ingresar" state={{ desde: location.pathname }} replace />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/" replace />;
  return children;
}
