import { useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatFecha } from '../lib/format.js';
import { Aviso } from '../components/ui.jsx';

export default function Perfil() {
  const { usuario } = useAuth();
  const [f, setF] = useState({ nombre: usuario.nombre, apellidos: usuario.apellidos, telefono: usuario.telefono || '' });
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  async function guardar(e) {
    e.preventDefault();
    setMensaje('');
    setError('');
    try {
      await api.updateProfile(f);
      setMensaje('Perfil actualizado.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="contenedor py-8">
      <div className="tarjeta mx-auto max-w-lg p-8">
        <h1 className="text-2xl font-bold">Mi perfil</h1>
        <p className="mt-1 text-sm text-cafe-600">
          {usuario.correo} · Rol: <b>{usuario.rol}</b> · Miembro desde {formatFecha(usuario.fecha_registro)}
        </p>
        <form onSubmit={guardar} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="p-nombre">Nombre</label>
            <input id="p-nombre" className="input" required value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="p-apellidos">Apellidos</label>
            <input id="p-apellidos" className="input" required value={f.apellidos} onChange={(e) => setF({ ...f, apellidos: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="p-tel">Teléfono</label>
            <input id="p-tel" className="input" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} />
          </div>
          <Aviso>{error}</Aviso>
          <Aviso tipo="exito">{mensaje}</Aviso>
          <button className="btn-primario">Guardar cambios</button>
        </form>
      </div>
    </div>
  );
}
