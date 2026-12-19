import { useState } from "react";
import { Link } from "react-router-dom";
import { showError, showSuccess } from "../../lib/alert";
import { MODO } from "../../lib/firebase";
import { mensajeAuth, resetPassword } from "../../services/authService";
import { AuthLayout } from "./AuthLayout";

export const RecoverPage = () => {
  const [email, setEmail] = useState("");

  const submit = async (ev) => {
    ev.preventDefault();
    try {
      await resetPassword(email);
      await showSuccess(MODO === "demo" ? "En modo demo no se envían correos: la contraseña es demo1234." : "Le enviamos un enlace a su correo.");
    } catch (error) {
      showError(mensajeAuth(error));
    }
  };

  return (
    <AuthLayout title="Recuperar contraseña" subtitle="Le enviaremos un enlace para crear una contraseña nueva.">
      <form onSubmit={submit}>
        <div className="form-floating mb-4">
          <input type="email" className="form-control" id="email" placeholder="nombre@ejemplo.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <label htmlFor="email">Correo electrónico</label>
        </div>
        <button className="btn btn-primary w-100">Enviar enlace</button>
      </form>
      <p className="text-center mt-4 mb-0">
        <Link to="/ingresar">Volver a iniciar sesión</Link>
      </p>
    </AuthLayout>
  );
};
