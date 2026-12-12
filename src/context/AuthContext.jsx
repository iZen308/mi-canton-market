import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(
    () =>
      api.onAuthChange((u) => {
        setUsuario(u);
        setCargando(false);
      }),
    [],
  );

  const valor = {
    usuario,
    cargando,
    esAdmin: usuario?.rol === 'administrador',
    esEmprendedor: usuario?.rol === 'emprendedor' || usuario?.rol === 'administrador',
  };
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
