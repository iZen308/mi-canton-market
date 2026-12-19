import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { OrderBadge } from "../../../components/ui";
import { useAuth } from "../../../contexts/AuthContext";
import { confirmAction, showError, showSuccess } from "../../../lib/alert";
import { formatCRC, formatFechaHora } from "../../../lib/format";
import { useSubscription } from "../../../lib/useSubscription";
import { direccionTexto } from "../../profile/domain/address";
import { METODOS_ENTREGA } from "../domain/checkout";
import { ACCION_PEDIDO, ETIQUETA_PEDIDO, PASOS_PEDIDO, TRANSICIONES, compradorPuedeCancelar } from "../domain/orderStatus";
import { describirPago } from "../domain/payment";
import { orderRepository } from "../repository/orderRepository";

function Timeline({ pedido }) {
  if (pedido.estado === "cancelado") return <div className="alert alert-danger py-2 small mb-0">Pedido cancelado</div>;
  const actual = PASOS_PEDIDO.indexOf(pedido.estado);
  const fechas = Object.fromEntries((pedido.historial || []).map((h) => [h.estado, h.fecha]));
  return (
    <ol className="order-steps list-unstyled d-flex mb-0" aria-label="Avance del pedido">
      {PASOS_PEDIDO.map((paso, i) => (
        <li key={paso} className={`flex-fill text-center ${i <= actual ? "done" : ""}`}>
          <span className="step-dot" />
          <div className="small fw-semibold">{ETIQUETA_PEDIDO[paso]}</div>
          <div className="small text-body-secondary">{fechas[paso] ? formatFechaHora(fechas[paso]) : ""}</div>
        </li>
      ))}
    </ol>
  );
}

/** Chat del pedido entre comprador y vendedor, en tiempo real (RF 6c). */
export function OrderChat({ pedido, rol }) {
  const { profile } = useAuth();
  const [texto, setTexto] = useState("");
  const fin = useRef(null);
  const { data: mensajes, loading } = useSubscription((ok, err) => orderRepository.subscribeMessages(pedido.id, ok, err), [pedido.id]);

  useEffect(() => {
    fin.current?.scrollIntoView({ block: "nearest" });
  }, [mensajes?.length]);

  const enviar = async (ev) => {
    ev.preventDefault();
    try {
      await orderRepository.sendMessage(pedido.id, { autor: profile, rol, texto });
      setTexto("");
    } catch (error) {
      showError(error);
    }
  };

  return (
    <div className="chat-box border rounded-3">
      <div className="chat-messages p-2">
        {loading && <div className="small text-body-secondary">Cargando…</div>}
        {!loading && !mensajes?.length && <div className="small text-body-secondary text-center py-3">Aún no hay mensajes. Escriba para coordinar la entrega.</div>}
        {mensajes?.map((m) => {
          const mio = m.id_autor === profile?.id;
          return (
            <div key={m.id} className={`d-flex mb-2 ${mio ? "justify-content-end" : ""}`}>
              <div className={`chat-bubble ${mio ? "mine" : ""}`}>
                <div className="small fw-semibold">{mio ? "Usted" : m.autor_nombre} <span className="fw-normal text-body-secondary">· {m.rol === "vendedor" ? "vendedor" : "comprador"}</span></div>
                <div>{m.texto}</div>
                <div className="small text-body-secondary text-end">{formatFechaHora(m.fecha_iso || m.fecha)}</div>
              </div>
            </div>
          );
        })}
        <div ref={fin} />
      </div>
      <form className="d-flex gap-2 border-top p-2" onSubmit={enviar}>
        <label htmlFor={`msg-${pedido.id}`} className="visually-hidden">Mensaje</label>
        <input id={`msg-${pedido.id}`} className="form-control form-control-sm" placeholder="Escriba un mensaje…" maxLength="500" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <button className="btn btn-primary btn-sm" disabled={!texto.trim()}>Enviar</button>
      </form>
    </div>
  );
}

/** Tarjeta de pedido para el comprador (rol "comprador") o el vendedor (rol "vendedor"). */
export function OrderCard({ pedido, rol }) {
  const [chat, setChat] = useState(false);
  const esVendedor = rol === "vendedor";

  const cambiar = async (estado) => {
    const r = await confirmAction({
      title: `${ACCION_PEDIDO[estado]}?`,
      text: estado === "cancelado" ? "Se repondrán las existencias de los productos." : `El pedido pasará a "${ETIQUETA_PEDIDO[estado]}".`,
      confirmText: ACCION_PEDIDO[estado],
      danger: estado === "cancelado",
    });
    if (!r.isConfirmed) return;
    try {
      await orderRepository.updateStatus(pedido, estado);
      await showSuccess(`Pedido ${ETIQUETA_PEDIDO[estado].toLowerCase()}`);
    } catch (error) {
      showError(error);
    }
  };

  const acciones = esVendedor ? TRANSICIONES[pedido.estado] : compradorPuedeCancelar(pedido) ? ["cancelado"] : [];

  return (
    <article className="card border-0 shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
          <div>
            {esVendedor ? (
              <h3 className="h6 mb-0">{pedido.comprador_nombre} <span className="text-body-secondary fw-normal">· {pedido.comprador_telefono}</span></h3>
            ) : (
              <Link to={`/emprendimiento/${pedido.id_emprendimiento}`} className="h6 mb-0 d-inline-block">{pedido.emprendimiento_nombre}</Link>
            )}
            <div className="small text-body-secondary">
              {pedido.id_compra} · {formatFechaHora(pedido.fecha_iso || pedido.fecha)} · {METODOS_ENTREGA[pedido.metodo_entrega]}
            </div>
          </div>
          <OrderBadge estado={pedido.estado} />
        </div>

        <ul className="list-unstyled small my-3">
          {pedido.detalles.map((d) => (
            <li key={d.id_producto} className="d-flex justify-content-between border-bottom py-1">
              <Link to={`/producto/${d.id_producto}`} className="text-body">{d.cantidad} × {d.nombre}</Link>
              <span>{formatCRC(d.subtotal)}</span>
            </li>
          ))}
          <li className="d-flex justify-content-between pt-1 text-body-secondary"><span>IVA (13 %)</span><span>{formatCRC(pedido.impuesto)}</span></li>
          <li className="d-flex justify-content-between text-body-secondary"><span>Envío</span><span>{formatCRC(pedido.costo_envio)}</span></li>
          <li className="d-flex justify-content-between fw-bold"><span>Total</span><span>{formatCRC(pedido.total)}</span></li>
        </ul>

        {pedido.direccion && <p className="small mb-1"><strong>Entregar en:</strong> {direccionTexto(pedido.direccion)} · {pedido.direccion.telefono}</p>}
        {pedido.pago && <p className="small mb-1"><strong>Pago:</strong> {describirPago(pedido.pago)} · ref. {pedido.pago.referencia}</p>}
        {pedido.nota && <p className="small bg-body-tertiary rounded p-2 mb-2">“{pedido.nota}”</p>}

        <div className="my-3"><Timeline pedido={pedido} /></div>

        <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center">
          <button className="btn btn-outline-primary btn-sm" onClick={() => setChat(!chat)}>
            💬 {chat ? "Ocultar mensajes" : esVendedor ? "Mensajes con el comprador" : "Mensajes con el vendedor"}
          </button>
          <div className="d-flex gap-2">
            {acciones.map((estado) => (
              <button key={estado} className={`btn btn-sm ${estado === "cancelado" ? "btn-outline-danger" : "btn-primary"}`} onClick={() => cambiar(estado)}>
                {estado === "cancelado" && !esVendedor ? "Cancelar pedido" : ACCION_PEDIDO[estado]}
              </button>
            ))}
          </div>
        </div>
        {chat && <div className="mt-3"><OrderChat pedido={pedido} rol={rol} /></div>}
        {!esVendedor && pedido.estado === "entregado" && (
          <p className="small text-body-secondary mt-3 mb-0">
            Califique los productos en su página de detalle y al vendedor en <Link to={`/emprendimiento/${pedido.id_emprendimiento}`}>su perfil</Link>.
          </p>
        )}
      </div>
    </article>
  );
}
