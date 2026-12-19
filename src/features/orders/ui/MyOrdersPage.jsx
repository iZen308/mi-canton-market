import { useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, Loading } from "../../../components/ui";
import { useAuth } from "../../../contexts/AuthContext";
import { useSubscription } from "../../../lib/useSubscription";
import { orderRepository } from "../repository/orderRepository";
import { OrderCard } from "./OrderCard";

// RF 6a: historial de pedidos del comprador, con estado en tiempo real.
export const MyOrdersPage = () => {
  const { user } = useAuth();
  const [filtro, setFiltro] = useState("todos");
  const { data, loading, error } = useSubscription((ok, err) => orderRepository.subscribeByBuyer(user.uid, ok, err), [user.uid]);

  const lista = (data || []).filter((p) =>
    filtro === "todos" ? true : filtro === "activos" ? ["pendiente", "en_proceso", "enviado"].includes(p.estado) : p.estado === filtro,
  );

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1">Mis pedidos</h1>
          <p className="text-body-secondary mb-0">Historial de compras, estado del envío y mensajes con cada vendedor.</p>
        </div>
        <select className="form-select w-auto" aria-label="Filtrar pedidos" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="todos">Todos</option>
          <option value="activos">En curso</option>
          <option value="entregado">Entregados</option>
          <option value="cancelado">Cancelados</option>
        </select>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <Loading />
      ) : lista.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <EmptyState icon="🧾" title="No hay pedidos" text="Cuando compre, sus pedidos aparecerán aquí.">
            <Link to="/catalogo" className="btn btn-primary">Explorar el catálogo</Link>
          </EmptyState>
        </div>
      ) : (
        <div className="vstack gap-3">
          {lista.map((p) => <OrderCard key={p.id} pedido={p} rol="comprador" />)}
        </div>
      )}
    </>
  );
};
