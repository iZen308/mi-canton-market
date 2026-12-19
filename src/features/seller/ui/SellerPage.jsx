import { useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, Loading, SafeImage, StatusBadge, Tabs } from "../../../components/ui";
import { useAuth } from "../../../contexts/AuthContext";
import { showError, showSuccess } from "../../../lib/alert";
import { useSubscription } from "../../../lib/useSubscription";
import { businessRepository } from "../../businesses/repository/businessRepository";
import { BusinessForm } from "../../businesses/ui/BusinessForm";
import { useCatalog } from "../../catalog/useCatalog";
import { orderRepository } from "../../orders/repository/orderRepository";
import { OrderCard } from "../../orders/ui/OrderCard";
import { ProductManager } from "../../products/ui/ProductManager";
import { reviewRepository } from "../../reviews/repository/reviewRepository";
import { ReviewList } from "../../reviews/ui/Reviews";
import { SalesReport } from "./SalesReport";

// RF 8a: panel de control del vendedor.
export const SellerPage = () => {
  const { user, profile } = useAuth();
  const { categorias, ubicaciones, loading: loadingCatalog } = useCatalog({ includeProducts: false });
  const negocio = useSubscription((ok, err) => businessRepository.subscribeByOwner(user.uid, ok, err), [user.uid]);

  if (negocio.loading || loadingCatalog || !profile) return <Loading />;
  const business = negocio.data;

  const crear = async (data) => {
    try {
      await businessRepository.create(user.uid, data);
      await showSuccess("Solicitud enviada al administrador");
    } catch (error) {
      showError(error);
    }
  };
  const actualizar = async (data) => {
    try {
      await businessRepository.update(business.id, data);
      await showSuccess("Datos actualizados");
    } catch (error) {
      showError(error);
    }
  };

  if (!business) {
    return (
      <div className="row justify-content-center">
        <div className="col-lg-9">
          <h1 className="h2 mb-1">Registre su emprendimiento</h1>
          <p className="text-body-secondary">Complete los datos de su negocio. El administrador los revisa y, al aprobarlos, podrá publicar productos y recibir pedidos.</p>
          <div className="card border-0 shadow">
            <div className="card-header text-bg-primary py-3"><h2 className="h5 mb-0">Datos del negocio</h2></div>
            <div className="card-body">
              <BusinessForm business={{ correo_contacto: profile.correo, telefono_contacto: profile.telefono }} ubicaciones={ubicaciones} onSave={crear} submitText="Enviar solicitud" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (business.estado !== "aprobado") {
    return (
      <div className="row justify-content-center">
        <div className="col-lg-9 vstack gap-4">
          <div className={`alert alert-${business.estado === "pendiente" ? "warning" : "danger"} mb-0`}>
            <div className="d-flex justify-content-between align-items-center">
              <strong>{business.nombre}</strong>
              <StatusBadge estado={business.estado} />
            </div>
            {business.estado === "pendiente"
              ? "Su solicitud está en revisión. Esta página se actualiza sola cuando el administrador la apruebe."
              : "Su solicitud fue rechazada. Revise los datos y escriba al administrador para más información."}
          </div>
          <div className="card border-0 shadow">
            <div className="card-header text-bg-primary py-3"><h2 className="h5 mb-0">Datos del negocio</h2></div>
            <div className="card-body">
              <BusinessForm business={business} ubicaciones={ubicaciones} onSave={actualizar} submitText="Guardar cambios" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <SellerDashboard business={business} categorias={categorias} ubicaciones={ubicaciones} onUpdate={actualizar} />;
};

function SellerDashboard({ business, categorias, ubicaciones, onUpdate }) {
  const { user } = useAuth();
  const [tab, setTab] = useState("pedidos");
  const [filtro, setFiltro] = useState("activos");
  const pedidos = useSubscription((ok, err) => orderRepository.subscribeBySeller(user.uid, ok, err), [user.uid]);
  const resenas = useSubscription((ok, err) => reviewRepository.subscribeByBusiness(business.id, ok, err), [business.id]);

  const lista = (pedidos.data || []).filter((p) => (filtro === "activos" ? ["pendiente", "en_proceso", "enviado"].includes(p.estado) : true));
  const pendientes = (pedidos.data || []).filter((p) => p.estado === "pendiente").length;

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div className="d-flex align-items-center gap-3">
          <SafeImage src={business.logo_url} alt="" className="business-logo rounded-3" fallback="🏪" />
          <div>
            <h1 className="h2 mb-0">{business.nombre}</h1>
            <Link to={`/emprendimiento/${business.id}`} className="small">Ver página pública</Link>
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => setTab("productos")}>+ Nuevo producto</button>
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "pedidos", label: "Pedidos", badge: pendientes },
          { id: "productos", label: "Productos" },
          { id: "ventas", label: "Ventas y estadísticas" },
          { id: "resenas", label: "Reseñas" },
          { id: "negocio", label: "Datos del negocio" },
        ]}
      />

      {tab === "pedidos" && (
        <>
          <div className="btn-group mb-3">
            <button className={`btn btn-sm ${filtro === "activos" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setFiltro("activos")}>Por atender</button>
            <button className={`btn btn-sm ${filtro === "todos" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setFiltro("todos")}>Todos</button>
          </div>
          {pedidos.error && <div className="alert alert-danger">{pedidos.error}</div>}
          {pedidos.loading ? (
            <Loading />
          ) : lista.length === 0 ? (
            <div className="card border-0 shadow-sm"><EmptyState icon="🧾" title={filtro === "activos" ? "No hay pedidos por atender" : "Aún no ha recibido pedidos"} /></div>
          ) : (
            <div className="row row-cols-1 row-cols-xl-2 g-3">
              {lista.map((p) => <div className="col" key={p.id}><OrderCard pedido={p} rol="vendedor" /></div>)}
            </div>
          )}
        </>
      )}
      {tab === "productos" && <ProductManager business={business} categorias={categorias} />}
      {tab === "ventas" && (pedidos.loading ? <Loading /> : <SalesReport pedidos={pedidos.data || []} business={business} />)}
      {tab === "resenas" && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">{resenas.loading ? <Loading /> : <ReviewList reviews={resenas.data} emptyText="Aún no tiene reseñas como vendedor." />}</div>
        </div>
      )}
      {tab === "negocio" && (
        <div className="card border-0 shadow">
          <div className="card-header text-bg-primary py-3"><h2 className="h5 mb-0">Datos del negocio</h2></div>
          <div className="card-body"><BusinessForm business={business} ubicaciones={ubicaciones} onSave={onUpdate} submitText="Guardar cambios" /></div>
        </div>
      )}
    </>
  );
}
