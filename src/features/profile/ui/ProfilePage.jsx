import { useState } from "react";
import { Loading } from "../../../components/ui";
import { useAuth } from "../../../contexts/AuthContext";
import { confirmDelete, showError, showSuccess } from "../../../lib/alert";
import { formatFecha } from "../../../lib/format";
import { userRepository } from "../../users/repository/userRepository";
import { direccionTexto, guardarDireccion, quitarDireccion } from "../domain/address";
import { AddressForm } from "./AddressForm";

// RF 1c: perfil con información personal y de contacto. RF 5b: varias direcciones de envío.
export const ProfilePage = () => {
  const { profile } = useAuth();
  const [form, setForm] = useState(null);
  const [editando, setEditando] = useState(null);

  if (!profile) return <Loading />;
  const datos = form || { nombre: profile.nombre, apellidos: profile.apellidos, telefono: profile.telefono || "" };
  const direcciones = profile.direcciones || [];

  const guardarDatos = async (ev) => {
    ev.preventDefault();
    if (datos.nombre.trim().length < 2) return showError("Escriba su nombre.");
    try {
      await userRepository.updateProfile(profile.id, datos);
      setForm(null);
      await showSuccess("Perfil actualizado");
    } catch (error) {
      showError(error);
    }
  };

  const guardarDir = async (d) => {
    try {
      await userRepository.updateDirecciones(profile.id, guardarDireccion(direcciones, d));
      setEditando(null);
      await showSuccess("Dirección guardada");
    } catch (error) {
      showError(error);
    }
  };

  const borrarDir = async (d) => {
    const r = await confirmDelete(d.alias, "dirección");
    if (!r.isConfirmed) return;
    await userRepository.updateDirecciones(profile.id, quitarDireccion(direcciones, d.id));
    await showSuccess("Dirección eliminada");
  };

  const cambiar = ({ target }) => setForm({ ...datos, [target.name]: target.value });

  return (
    <>
      <h1 className="h2 mb-1">Mi perfil</h1>
      <p className="text-body-secondary mb-4">
        {profile.correo} · Rol: <strong>{profile.rol}</strong> · Miembro desde {formatFecha(profile.fecha_registro)}
      </p>
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow">
            <div className="card-header text-bg-primary py-3"><h2 className="h5 mb-0">Información personal y de contacto</h2></div>
            <form className="card-body vstack gap-3" onSubmit={guardarDatos}>
              <div>
                <label className="form-label" htmlFor="p-nombre">Nombre</label>
                <input id="p-nombre" name="nombre" className="form-control" value={datos.nombre} onChange={cambiar} />
              </div>
              <div>
                <label className="form-label" htmlFor="p-apellidos">Apellidos</label>
                <input id="p-apellidos" name="apellidos" className="form-control" value={datos.apellidos} onChange={cambiar} />
              </div>
              <div>
                <label className="form-label" htmlFor="p-tel">Teléfono</label>
                <input id="p-tel" name="telefono" className="form-control" value={datos.telefono} onChange={cambiar} />
              </div>
              <div>
                <label className="form-label" htmlFor="p-correo">Correo electrónico</label>
                <input id="p-correo" className="form-control" value={profile.correo} disabled />
              </div>
              <button className="btn btn-primary" disabled={!form}>Guardar cambios</button>
            </form>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="card border-0 shadow">
            <div className="card-header text-bg-primary py-3 d-flex justify-content-between align-items-center">
              <h2 className="h5 mb-0">Direcciones de envío</h2>
              {editando === null && <button className="btn btn-light btn-sm" onClick={() => setEditando({})}>+ Agregar</button>}
            </div>
            <div className="card-body">
              {editando !== null && (
                <div className="border rounded-3 p-3 mb-3">
                  <AddressForm key={editando.id || "nueva"} initial={editando} onSave={guardarDir} onCancel={() => setEditando(null)} />
                </div>
              )}
              {direcciones.length === 0 && editando === null && <p className="text-body-secondary mb-0">Aún no tiene direcciones guardadas.</p>}
              <ul className="list-group">
                {direcciones.map((d) => (
                  <li key={d.id} className="list-group-item d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <strong>{d.alias}</strong> {d.predeterminada && <span className="badge text-bg-primary ms-1">Predeterminada</span>}
                      <div className="small">{direccionTexto(d)}</div>
                      <div className="small text-body-secondary">{d.telefono}</div>
                    </div>
                    <div className="d-flex gap-2">
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setEditando(d)}>Editar</button>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => borrarDir(d)}>Eliminar</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
