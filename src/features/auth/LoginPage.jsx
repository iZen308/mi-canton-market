import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { showError, showSuccess } from "../../lib/alert";
import { MODO } from "../../lib/firebase";
import { login, loginWithGoogle, mensajeAuth } from "../../services/authService";
import { AuthLayout } from "./AuthLayout";

export const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const goBack = () => navigate(location.state?.from?.pathname || "/", { replace: true });

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    try {
      await login(form.email, form.password);
      await showSuccess("¡Bienvenido!");
      // Regresa a la página protegida que se intentó abrir, o al inicio
      goBack();
    } catch (error) {
      console.error(error);
      showError(mensajeAuth(error));
    } finally {
      setSending(false);
    }
  };

  const google = async () => {
    try {
      await loginWithGoogle();
      await showSuccess("¡Bienvenido!");
      goBack();
    } catch (error) {
      showError(mensajeAuth(error));
    }
  };

  return (
    <AuthLayout title="Iniciar sesión" subtitle="Acceda para comprar o administrar su emprendimiento.">
      <form onSubmit={submit}>
        <div className="form-floating mb-3">
          <input type="email" className="form-control" id="email" placeholder="nombre@ejemplo.com" autoComplete="email" required value={form.email} onChange={({ target }) => setForm({ ...form, email: target.value })} />
          <label htmlFor="email">Correo electrónico</label>
        </div>
        <div className="form-floating">
          <input type="password" className="form-control" id="password" placeholder="Contraseña" autoComplete="current-password" required value={form.password} onChange={({ target }) => setForm({ ...form, password: target.value })} />
          <label htmlFor="password">Contraseña</label>
        </div>

        <button className="btn btn-primary w-100 mt-4" disabled={sending}>
          {sending ? "Ingresando…" : "Ingresar"}
        </button>
      </form>

      {MODO === "firebase" && (
        <button type="button" className="btn btn-outline-secondary w-100 mt-2" onClick={google}>
          Continuar con Google
        </button>
      )}

      <div className="d-flex justify-content-between mt-4 small">
        <Link to="/recuperar">¿Olvidó su contraseña?</Link>
        <span>
          ¿No tiene cuenta? <Link to="/registro">Crear cuenta</Link>
        </span>
      </div>
      <p className="text-center mt-3 mb-0 small">
        <Link to="/" className="text-body-secondary">← Volver a la tienda</Link>
      </p>
    </AuthLayout>
  );
};
