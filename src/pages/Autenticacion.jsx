import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Aviso } from '../components/ui.jsx';
import { MODO } from '../lib/config.js';

function Marco({ titulo, subtitulo, children }) {
  return (
    <div className="contenedor flex justify-center py-12">
      <div className="tarjeta w-full max-w-md p-8">
        <h1 className="text-2xl font-bold">{titulo}</h1>
        {subtitulo && <p className="mt-1 text-sm text-cafe-600">{subtitulo}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

function BotonGoogle({ onError }) {
  const navigate = useNavigate();
  if (MODO === 'demo') return null;
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-xs text-cafe-600">
        <span className="h-px flex-1 bg-cafe-200" />o<span className="h-px flex-1 bg-cafe-200" />
      </div>
      <button
        type="button"
        className="btn-secundario w-full"
        onClick={async () => {
          try {
            await api.loginWithGoogle();
            navigate('/');
          } catch (e) {
            onError(e.message);
          }
        }}
      >
        <svg viewBox="0 0 48 48" className="h-5 w-5"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
        Continuar con Google
      </button>
    </>
  );
}

export function Ingresar() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={location.state?.desde || '/'} replace />;

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    setError('');
    try {
      await api.login(correo, password);
      navigate(location.state?.desde || '/', { replace: true });
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  return (
    <Marco titulo="Ingresar" subtitulo="Bienvenido de vuelta a Mi Cantón Market.">
      {MODO === 'demo' && (
        <Aviso tipo="info">
          Cuentas de prueba (contraseña <b>demo1234</b>): comprador@demo.cr, emprendedor@demo.cr y admin@demo.cr.
        </Aviso>
      )}
      <form onSubmit={enviar} className="mt-4 space-y-4">
        <div>
          <label className="label" htmlFor="correo">Correo electrónico</label>
          <input id="correo" type="email" autoComplete="email" required className="input" value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Contraseña</label>
          <input id="password" type="password" autoComplete="current-password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Aviso>{error}</Aviso>
        <button className="btn-primario w-full" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
      <BotonGoogle onError={setError} />
      <div className="mt-6 flex justify-between text-sm">
        <Link to="/recuperar" className="text-monte-700 hover:underline">¿Olvidó su contraseña?</Link>
        <Link to="/registro" className="font-semibold text-monte-700 hover:underline">Crear cuenta</Link>
      </div>
    </Marco>
  );
}

export function Registro() {
  const navigate = useNavigate();
  const [f, setF] = useState({ nombre: '', apellidos: '', correo: '', telefono: '', password: '', confirmar: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const campo = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });

  async function enviar(e) {
    e.preventDefault();
    if (f.password !== f.confirmar) return setError('Las contraseñas no coinciden.');
    setEnviando(true);
    setError('');
    try {
      await api.register(f);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  return (
    <Marco titulo="Crear cuenta" subtitulo="Compra a emprendedores de tu cantón. Si vendes, luego registras tu emprendimiento.">
      <form onSubmit={enviar} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="nombre">Nombre</label>
            <input id="nombre" required className="input" autoComplete="given-name" {...campo('nombre')} />
          </div>
          <div>
            <label className="label" htmlFor="apellidos">Apellidos</label>
            <input id="apellidos" required className="input" autoComplete="family-name" {...campo('apellidos')} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="r-correo">Correo electrónico</label>
          <input id="r-correo" type="email" required className="input" autoComplete="email" {...campo('correo')} />
        </div>
        <div>
          <label className="label" htmlFor="telefono">Teléfono (opcional)</label>
          <input id="telefono" type="tel" className="input" placeholder="8888-8888" {...campo('telefono')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="r-pass">Contraseña</label>
            <input id="r-pass" type="password" minLength={6} required className="input" autoComplete="new-password" {...campo('password')} />
          </div>
          <div>
            <label className="label" htmlFor="r-conf">Confirmar</label>
            <input id="r-conf" type="password" minLength={6} required className="input" autoComplete="new-password" {...campo('confirmar')} />
          </div>
        </div>
        <Aviso>{error}</Aviso>
        <button className="btn-primario w-full" disabled={enviando}>{enviando ? 'Creando cuenta…' : 'Crear cuenta'}</button>
      </form>
      <BotonGoogle onError={setError} />
      <p className="mt-6 text-center text-sm">
        ¿Ya tiene cuenta? <Link to="/ingresar" className="font-semibold text-monte-700 hover:underline">Ingresar</Link>
      </p>
    </Marco>
  );
}

export function Recuperar() {
  const [correo, setCorreo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setMensaje('');
    try {
      setMensaje(await api.resetPassword(correo));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Marco titulo="Recuperar contraseña" subtitulo="Le enviaremos un enlace para crear una contraseña nueva.">
      <form onSubmit={enviar} className="space-y-4">
        <div>
          <label className="label" htmlFor="rec-correo">Correo electrónico</label>
          <input id="rec-correo" type="email" required className="input" value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </div>
        <Aviso>{error}</Aviso>
        <Aviso tipo="exito">{mensaje}</Aviso>
        <button className="btn-primario w-full">Enviar enlace</button>
      </form>
      <p className="mt-6 text-center text-sm"><Link to="/ingresar" className="text-monte-700 hover:underline">Volver a ingresar</Link></p>
    </Marco>
  );
}
