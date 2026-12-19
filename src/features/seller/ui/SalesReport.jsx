import { useState } from "react";
import { Stars } from "../../../components/ui";
import { formatCRC } from "../../../lib/format";
import { ETIQUETA_PEDIDO } from "../../orders/domain/orderStatus";
import { resumenVentas, ventasPorMes } from "../domain/sales";

// RF 8b: informes de ventas y estadísticas.
export function SalesReport({ pedidos, business }) {
  const [dias, setDias] = useState(30);
  const r = resumenVentas(pedidos, { dias });
  const meses = ventasPorMes(pedidos, 6);
  const maxMes = Math.max(1, ...meses.map((m) => m.monto));
  const maxProd = Math.max(1, ...r.masVendidos.map((m) => m.unidades));

  const tarjetas = [
    ["Ventas netas (sin IVA)", formatCRC(r.totalVendido)],
    ["Pedidos entregados", r.pedidosEntregados],
    ["Ticket promedio", formatCRC(r.ticketPromedio)],
    ["Pedidos en curso", r.pedidosActivos],
    ["Unidades vendidas", r.unidades],
    ["Tasa de cancelación", `${r.tasaCancelacion} %`],
  ];

  return (
    <div className="vstack gap-4">
      <div className="d-flex align-items-center gap-2">
        <label htmlFor="periodo" className="form-label mb-0">Periodo:</label>
        <select id="periodo" className="form-select w-auto" value={dias} onChange={(e) => setDias(Number(e.target.value))}>
          <option value={7}>Últimos 7 días</option>
          <option value={30}>Últimos 30 días</option>
          <option value={90}>Últimos 90 días</option>
          <option value={0}>Todo el historial</option>
        </select>
        <span className="ms-auto small text-body-secondary">Calificación del negocio: <Stars value={business.calificacion_prom} count={business.num_resenas} size="small" /></span>
      </div>
      <div className="row row-cols-2 row-cols-md-3 g-3">
        {tarjetas.map(([t, v]) => (
          <div className="col" key={t}>
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <div className="small text-body-secondary">{t}</div>
                <div className="fs-4 fw-bold">{v}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white"><h3 className="h6 mb-0">Ventas entregadas por mes</h3></div>
            <div className="card-body">
              <div className="month-chart d-flex align-items-end gap-2" role="img" aria-label="Ventas por mes">
                {meses.map((m) => (
                  <div key={m.clave} className="flex-fill text-center">
                    <div className="small fw-semibold">{m.monto ? formatCRC(m.monto) : ""}</div>
                    <div className="bar bg-primary rounded-top mx-auto" style={{ height: `${Math.max(2, (m.monto / maxMes) * 140)}px` }} />
                    <div className="small text-body-secondary">{m.etiqueta}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white"><h3 className="h6 mb-0">Productos más vendidos</h3></div>
            <div className="card-body">
              {r.masVendidos.length === 0 ? (
                <p className="text-body-secondary mb-0">Sin ventas entregadas en este periodo.</p>
              ) : (
                r.masVendidos.map((m) => (
                  <div key={m.id} className="mb-2">
                    <div className="d-flex justify-content-between small"><span>{m.nombre}</span><span>{m.unidades} u · {formatCRC(m.monto)}</span></div>
                    <div className="progress" style={{ height: 8 }}><div className="progress-bar" style={{ width: `${(m.unidades / maxProd) * 100}%` }} /></div>
                  </div>
                ))
              )}
              <hr />
              <div className="small">
                {Object.entries(r.porEstado).map(([estado, n]) => (
                  <span key={estado} className="me-3">{ETIQUETA_PEDIDO[estado]}: <strong>{n}</strong></span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
