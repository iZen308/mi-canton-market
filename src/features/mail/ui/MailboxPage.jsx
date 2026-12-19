import { useState } from "react";
import { EmptyState, Loading } from "../../../components/ui";
import { useAuth } from "../../../contexts/AuthContext";
import { MODO } from "../../../lib/firebase";
import { formatFechaHora } from "../../../lib/format";
import { useSubscription } from "../../../lib/useSubscription";
import { mailRepository } from "../repository/mailRepository";

// RF 5c: confirmaciones de pedido por correo electrónico.
export const MailboxPage = () => {
  const { user, profile } = useAuth();
  const { data, loading } = useSubscription((ok, err) => mailRepository.subscribeInbox(user.uid, ok, err), [user.uid]);
  const [abierto, setAbierto] = useState(null);

  return (
    <>
      <h1 className="h2 mb-1">Mis correos</h1>
      <p className="text-body-secondary">
        Confirmaciones y avisos enviados a <strong>{profile?.correo || user.email}</strong>.{" "}
        {MODO === "demo"
          ? "En modo demo los correos se simulan aquí."
          : "Con la extensión Trigger Email de Firebase también llegan a su bandeja real."}
      </p>
      {loading ? (
        <Loading />
      ) : !data?.length ? (
        <div className="card border-0 shadow-sm"><EmptyState icon="✉️" title="No hay correos" text="Al confirmar una compra recibirá aquí la confirmación." /></div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="list-group shadow-sm">
              {data.map((m) => (
                <button key={m.id} type="button" className={`list-group-item list-group-item-action ${abierto?.id === m.id ? "active" : ""}`} onClick={() => setAbierto(m)}>
                  <div className="fw-semibold text-truncate">{m.message?.subject}</div>
                  <small>{formatFechaHora(m.fecha_iso || m.fecha)} · {m.to}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="col-lg-7">
            {abierto ? (
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white">
                  <div className="fw-semibold">{abierto.message.subject}</div>
                  <small className="text-body-secondary">Para: {abierto.to}</small>
                </div>
                <div className="card-body">
                  <iframe title="Contenido del correo" className="mail-frame w-100 border-0" sandbox="" srcDoc={abierto.message.html} />
                </div>
              </div>
            ) : (
              <div className="card border-0 shadow-sm"><EmptyState icon="📨" title="Seleccione un correo para leerlo" /></div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
