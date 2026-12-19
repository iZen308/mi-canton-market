/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "../lib/authClient";
import { auth } from "../lib/firebase";
import { userRepository } from "../features/users/repository/userRepository";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let stopProfile = null;

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      stopProfile?.();
      stopProfile = null;
      setUser(currentUser);

      if (!currentUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      // El perfil (rol, estado, direcciones) se escucha en tiempo real desde Firestore.
      stopProfile = userRepository.subscribe(
        currentUser.uid,
        (data) => {
          // El perfil lo crea authService al registrarse o ingresar; mientras tanto es null.
          setProfile(data);
          setLoading(false);
        },
        (error) => {
          console.error(error);
          setLoading(false);
        },
      );
    });

    return () => {
      unsubscribe();
      stopProfile?.();
    };
  }, []);

  const value = {
    user,
    profile,
    loading,
    isAdmin: profile?.rol === "administrador",
    isSeller: profile?.rol === "emprendedor" || profile?.rol === "administrador",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom Hook
export const useAuth = () => {
  return useContext(AuthContext);
};
