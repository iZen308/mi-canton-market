import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { showError, showSuccess } from "../../lib/alert";
import { mensajeAuth, register } from "../../services/authService";
import { AuthLayout } from "./AuthLayout";

// RF 1a: registro como comprador o como vendedor.
export const RegisterPage = () => {
  const [form, setForm] = useState({
    nombre: "",
    apellidos: "",
    email: "",
    telefono: "",
    password: "",
    confirmPassword: "",
    tipo_cuenta: "comprador",
  });
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  const change = ({ target }) => setForm({ ...form, [target.name]: target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    if (form.password !== form.confirmPassword) {
      showError("Las contraseñas no coinciden. Favor revisar.");
      return;
    }
    if (form.telefono.replace(/\D/g, "").length !== 8) {
      showError("El teléfono debe tener 8 dígitos.");
      return;
    }
    setSending(true);
    try {
      await register(form);
      await showSuccess("Cuenta creada");
      // El vendedor continúa con el registro de su emprendimiento.
      navigate(form.tipo_cuenta === "vendedor" ? "/vender" : "/", { replace: true });
    } catch (error) {
      console.error(error);
      showError(mensajeAuth(error, "No fue posible crear la cuenta."));
      setSending(false);
    }
  };

  return (
    <AuthLayout title="Crear cuenta" subtitle="Regístrese con su correo electrónico.">
      <form onSubmit={submit}>
        <fieldset className="mb-3">
          <legend className="form-label fs-6">¿Cómo usará Mi Cantón Market?</legend>
          <div className="btn-group w-100" role="group">
            <input type="radio" className="btn-check" name="tipo_cuenta" id="tipo-comprador" value="comprador" checked={form.tipo_cuenta === "comprador"} onChange={change} />
            <label className="btn btn-outline-primary" htmlFor="tipo-comprador">🛍️ Quiero comprar</label>
            <input type="radio" className="btn-check" name="tipo_cuenta" id="tipo-vendedor" value="vendedor" checked={form.tipo_cuenta === "vendedor"} onChange={change} />
            <label className="btn btn-outline-primary" htmlFor="tipo-vendedor">🏪 Quiero vender</label>
          </div>
          {form.tipo_cuenta === "vendedor" && (
            <div className="form-text">Después de crear la cuenta registrará su emprendimiento; el administrador lo aprueba antes de publicar productos.</div>
          )}
        </fieldset>
        <div className="row g-3 mb-3">
          <div className="col-sm-6">
            <label className="form-label" htmlFor="nombre">Nombre</label>
            <input id="nombre" name="nombre" className="form-control" required minLength="2" autoComplete="given-name" value={form.nombre} onChange={change} />
          </div>
          <div className="col-sm-6">
            <label className="form-label" htmlFor="apellidos">Apellidos</label>
            <input id="apellidos" name="apellidos" className="form-control" required minLength="2" autoComplete="family-name" value={form.apellidos} onChange={change} />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">Correo electrónico</label>
          <input id="email" name="email" type="email" className="form-control" required autoComplete="email" value={form.email} onChange={change} />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="telefono">Teléfono</label>
          <input id="telefono" name="telefono" type="tel" className="form-control" required placeholder="8888-8888" autoComplete="tel" value={form.telefono} onChange={change} />
        </div>
        <div className="row g-3 mb-4">
          <div className="col-sm-6">
            <label className="form-label" htmlFor="password">Contraseña</label>
            <input id="password" name="password" type="password" className="form-control" required minLength="6" autoComplete="new-password" value={form.password} onChange={change} />
            <div className="form-text">Mínimo 6 caracteres.</div>
          </div>
          <div className="col-sm-6">
            <label className="form-label" htmlFor="confirmPassword">Confirmar contraseña</label>
            <input id="confirmPassword" name="confirmPassword" type="password" className="form-control" required minLength="6" autoComplete="new-password" value={form.confirmPassword} onChange={change} />
          </div>
        </div>
        <button className="btn btn-primary w-100" disabled={sending}>
          {sending ? "Creando cuenta…" : "Crear cuenta"}
        </button>
      </form>
      <p className="text-center text-body-secondary mt-4 mb-0">
        ¿Ya tiene cuenta? <Link to="/ingresar">Ingresar</Link>
      </p>
    </AuthLayout>
  );
};
