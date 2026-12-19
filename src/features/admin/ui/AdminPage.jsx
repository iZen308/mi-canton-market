import { useState } from "react";
import { Link } from "react-router-dom";
import { Loading, OrderBadge, SafeImage, Stars, StatusBadge, Tabs } from "../../../components/ui";
import { useAuth } from "../../../contexts/AuthContext";
import { confirmAction, confirmDelete, showError, showSuccess } from "../../../lib/alert";
import { MODO } from "../../../lib/firebase";
import { formatCRC, formatFecha } from "../../../lib/format";
import { useSubscription } from "../../../lib/useSubscription";
import { businessRepository } from "../../businesses/repository/businessRepository";
import { catalogRepository } from "../../catalog/repository/catalogRepository";
import { orderRepository } from "../../orders/repository/orderRepository";
import { productRepository } from "../../products/repository/productRepository";
import { reviewRepository } from "../../reviews/repository/reviewRepository";
import { userRepository } from "../../users/repository/userRepository";

const ejecutar = async (fn, ok) => {
  try {
    await fn();
    if (ok) await showSuccess(ok);
  } catch (error) {
    showError(error);
  }
};

// Panel de administración: aprobación de vendedores y productos (RF 8c), usuarios, moderación y catálogos.
export const AdminPage = () => {
  const [tab, setTab] = useState("emprendimientos");
  const emps = useSubscription((ok, err) => businessRepository.subscribeAll(ok, err), []);
  const prods = useSubscription((ok, err) => productRepository.subscribeAll(ok, err), []);
  const users = useSubscription((ok, err) => userRepository.subscribeAll(ok, err), []);

  const empsPendientes = (emps.data || []).filter((e) => e.estado === "pendiente").length;
  const prodsPendientes = (prods.data || []).filter((p) => p.estado_aprobacion === "pendiente").length;

  return (
    <>
      <h1 className="h2 mb-1">Administración</h1>
      <p className="text-body-secondary mb-4">Apruebe vendedores y productos, gestione cuentas, modere contenido y mantenga los catálogos.</p>
      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "emprendimientos", label: "Vendedores", badge: empsPendientes },
          { id: "productos", label: "Productos", badge: prodsPendientes },
          { id: "usuarios", label: "Usuarios" },
          { id: "pedidos", label: "Pedidos" },
          { id: "resenas", label: "Reseñas" },
          { id: "catalogos", label: "Categorías y ubicaciones" },
        ]}
      />
      {tab === "emprendimientos" && <BusinessesTab emps={emps} users={users.data || []} />}
      {tab === "productos" && <ProductsTab prods={prods} />}
      {tab === "usuarios" && <UsersTab users={users} />}
      {tab === "pedidos" && <OrdersTab />}
      {tab === "resenas" && <ReviewsTab />}
      {tab === "catalogos" && <CatalogsTab />}
    </>
  );
};

const orden = { pendiente: 0, aprobado: 1, rechazado: 2 };

function BusinessesTab({ emps, users }) {
  if (emps.loading) return <Loading />;
  const lista = [...emps.data].sort((a, b) => orden[a.estado] - orden[b.estado]);
  const dueno = (e) => users.find((u) => u.id === e.id_usuario);
  return (
    <div className="vstack gap-3">
      {lista.map((e) => (
        <div key={e.id} className="card border-0 shadow-sm">
          <div className="card-body d-md-flex gap-3 align-items-center">
            <SafeImage src={e.logo_url} alt="" className="business-logo rounded-3" fallback="🏪" />
            <div className="flex-grow-1">
              <div className="d-flex gap-2 align-items-center"><strong>{e.nombre}</strong><StatusBadge estado={e.estado} /></div>
              <div className="small text-body-secondary">
                {dueno(e) ? `${dueno(e).nombre} ${dueno(e).apellidos}` : e.id_usuario} · {e.telefono_contacto} · {e.correo_contacto} · solicitado el {formatFecha(e.fecha_creacion)}
              </div>
              <div className="small">{e.descripcion}</div>
            </div>
            <div className="d-flex gap-2 mt-2 mt-md-0">
              {e.estado !== "aprobado" && (
                <button className="btn btn-success btn-sm" onClick={() => ejecutar(() => businessRepository.setEstado(e, "aprobado", dueno(e)), "Vendedor aprobado")}>Aprobar</button>
              )}
              {e.estado !== "rechazado" && (
                <button className="btn btn-outline-danger btn-sm" onClick={() => ejecutar(() => businessRepository.setEstado(e, "rechazado"), "Vendedor rechazado")}>{e.estado === "aprobado" ? "Suspender" : "Rechazar"}</button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductsTab({ prods }) {
  const [filtro, setFiltro] = useState("pendiente");
  if (prods.loading) return <Loading />;
  const lista = prods.data.filter((p) => filtro === "todos" || p.estado_aprobacion === filtro);
  return (
    <>
      <select className="form-select w-auto mb-3" aria-label="Filtrar productos" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
        <option value="pendiente">Pendientes de aprobación</option>
        <option value="aprobado">Aprobados</option>
        <option value="rechazado">Rechazados</option>
        <option value="todos">Todos</option>
      </select>
      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-secondary"><tr><th>Producto</th><th>Vendedor</th><th className="text-end">Precio</th><th>Estado</th><th className="text-center">Acciones</th></tr></thead>
            <tbody>
              {lista.length === 0 && <tr><td colSpan="5" className="text-center text-body-secondary py-4">No hay productos en esta lista.</td></tr>}
              {lista.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="d-flex gap-2 align-items-center">
                      <SafeImage src={p.imagenes?.[0]} alt="" className="product-thumb" />
                      <div><div className="fw-semibold">{p.nombre}</div><div className="small text-body-secondary text-truncate description-cell">{p.descripcion}</div></div>
                    </div>
                  </td>
                  <td>{p.emprendimiento_nombre}</td>
                  <td className="text-end">{formatCRC(p.precio)}</td>
                  <td><StatusBadge estado={p.estado_aprobacion} /></td>
                  <td>
                    <div className="d-flex gap-2 justify-content-center">
                      {p.estado_aprobacion !== "aprobado" && <button className="btn btn-success btn-sm" onClick={() => ejecutar(() => productRepository.setAprobacion(p.id, "aprobado"), "Producto aprobado")}>Aprobar</button>}
                      {p.estado_aprobacion !== "rechazado" && <button className="btn btn-outline-danger btn-sm" onClick={() => ejecutar(() => productRepository.setAprobacion(p.id, "rechazado"), "Producto retirado")}>{p.estado_aprobacion === "aprobado" ? "Retirar" : "Rechazar"}</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function UsersTab({ users }) {
  const { profile } = useAuth();
  if (users.loading) return <Loading />;
  const lista = [...users.data].sort((a, b) => String(a.nombre).localeCompare(String(b.nombre)));
  return (
    <div className="card border-0 shadow-sm">
      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-secondary"><tr><th>Usuario</th><th>Rol</th><th>Tipo de cuenta</th><th>Estado</th><th className="text-end">Acción</th></tr></thead>
          <tbody>
            {lista.map((u) => (
              <tr key={u.id}>
                <td><div className="fw-semibold">{u.nombre} {u.apellidos}</div><div className="small text-body-secondary">{u.correo} · {u.telefono}</div></td>
                <td className="text-capitalize">{u.rol}</td>
                <td className="text-capitalize">{u.tipo_cuenta || "comprador"}</td>
                <td><StatusBadge estado={u.estado} /></td>
                <td className="text-end">
                  {u.id !== profile.id &&
                    (u.estado === "activo" ? (
                      <button className="btn btn-outline-danger btn-sm" onClick={async () => (await confirmAction({ title: "¿Suspender la cuenta?", text: `${u.nombre} no podrá ingresar.`, danger: true, confirmText: "Suspender" })).isConfirmed && ejecutar(() => userRepository.setEstado(u.id, "suspendido"), "Cuenta suspendida")}>Suspender</button>
                    ) : (
                      <button className="btn btn-outline-success btn-sm" onClick={() => ejecutar(() => userRepository.setEstado(u.id, "activo"), "Cuenta reactivada")}>Reactivar</button>
                    ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrdersTab() {
  const { data, loading } = useSubscription((ok, err) => orderRepository.subscribeAll(ok, err), []);
  if (loading) return <Loading />;
  return (
    <div className="card border-0 shadow-sm">
      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-secondary"><tr><th>Pedido</th><th>Comprador</th><th>Vendedor</th><th className="text-end">Total</th><th>Estado</th></tr></thead>
          <tbody>
            {data.map((p) => (
              <tr key={p.id}>
                <td><div className="small fw-semibold">{p.id_compra}</div><div className="small text-body-secondary">{formatFecha(p.fecha_iso || p.fecha)}</div></td>
                <td>{p.comprador_nombre}</td>
                <td>{p.emprendimiento_nombre}</td>
                <td className="text-end">{formatCRC(p.total)}</td>
                <td><OrderBadge estado={p.estado} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReviewsTab() {
  const { data, loading } = useSubscription((ok, err) => reviewRepository.subscribeAll(ok, err), []);
  if (loading || !data) return <Loading />;
  const lista = [...data].sort((a, b) => String(b.fecha_iso).localeCompare(String(a.fecha_iso)));
  return (
    <div className="vstack gap-2">
      {lista.map((r) => (
        <div key={`${r.tipo}-${r.id}`} className="card border-0 shadow-sm">
          <div className="card-body d-flex justify-content-between gap-3">
            <div>
              <div className="small">
                <strong>{r.usuario_nombre}</strong> sobre{" "}
                {r.tipo === "producto" ? <Link to={`/producto/${r.id_producto}`}>un producto</Link> : <Link to={`/emprendimiento/${r.id_emprendimiento}`}>un vendedor</Link>} · {formatFecha(r.fecha_iso)}
              </div>
              <Stars value={r.calificacion} size="small" />
              {r.comentario && <div>{r.comentario}</div>}
            </div>
            <button className="btn btn-outline-danger btn-sm align-self-start" onClick={async () => (await confirmDelete(r.comentario || "esta reseña", "reseña")).isConfirmed && ejecutar(() => reviewRepository.remove(r), "Reseña retirada")}>Retirar</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function CatalogsTab() {
  const cats = useSubscription((ok, err) => catalogRepository.subscribeCategorias(ok, err), []);
  const ubis = useSubscription((ok, err) => catalogRepository.subscribeUbicaciones(ok, err), []);
  const [cat, setCat] = useState({ nombre: "", descripcion: "" });
  const [ubi, setUbi] = useState({ provincia: "", canton: "", distrito: "" });
  const [cargando, setCargando] = useState(false);

  if (cats.loading || ubis.loading) return <Loading />;

  const seed = async () => {
    setCargando(true);
    try {
      const r = await catalogRepository.seedDemoData();
      await showSuccess(`Cargados: ${r.categorias} categorías, ${r.ubicaciones} ubicaciones, ${r.emprendimientos} emprendimientos y ${r.productos} productos.`);
    } catch (error) {
      showError(error);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="vstack gap-4">
      {MODO === "firebase" && (
        <div className="alert alert-info d-flex justify-content-between align-items-center gap-3 mb-0">
          <span>¿Proyecto de Firebase vacío? Cargue los datos de ejemplo (categorías, ubicaciones, emprendimientos y productos).</span>
          <button className="btn btn-primary btn-sm text-nowrap" disabled={cargando} onClick={seed}>{cargando ? "Cargando…" : "Cargar datos de ejemplo"}</button>
        </div>
      )}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header text-bg-primary"><h2 className="h6 mb-0">Categorías</h2></div>
            <ul className="list-group list-group-flush">
              {cats.data.map((c) => (
                <li key={c.id} className="list-group-item d-flex justify-content-between">
                  <span><strong>{c.nombre}</strong> <span className="small text-body-secondary">{c.descripcion}</span></span>
                  <button className="btn btn-link text-danger btn-sm p-0" onClick={() => ejecutar(() => catalogRepository.removeCategoria(c.id), "Categoría eliminada")}>Eliminar</button>
                </li>
              ))}
            </ul>
            <form className="card-body d-flex gap-2" onSubmit={(e) => { e.preventDefault(); if (cat.nombre.trim()) ejecutar(async () => { await catalogRepository.addCategoria(cat); setCat({ nombre: "", descripcion: "" }); }, "Categoría agregada"); }}>
              <input className="form-control" placeholder="Nombre" aria-label="Nombre de la categoría" value={cat.nombre} onChange={(e) => setCat({ ...cat, nombre: e.target.value })} />
              <input className="form-control" placeholder="Descripción" aria-label="Descripción de la categoría" value={cat.descripcion} onChange={(e) => setCat({ ...cat, descripcion: e.target.value })} />
              <button className="btn btn-primary">Agregar</button>
            </form>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header text-bg-primary"><h2 className="h6 mb-0">Ubicaciones</h2></div>
            <ul className="list-group list-group-flush">
              {ubis.data.map((u) => (
                <li key={u.id} className="list-group-item d-flex justify-content-between">
                  <span>{u.canton}, {u.distrito} <span className="small text-body-secondary">({u.provincia})</span></span>
                  <button className="btn btn-link text-danger btn-sm p-0" onClick={() => ejecutar(() => catalogRepository.removeUbicacion(u.id), "Ubicación eliminada")}>Eliminar</button>
                </li>
              ))}
            </ul>
            <form className="card-body d-flex gap-2" onSubmit={(e) => { e.preventDefault(); if (ubi.provincia && ubi.canton && ubi.distrito) ejecutar(async () => { await catalogRepository.addUbicacion(ubi); setUbi({ provincia: "", canton: "", distrito: "" }); }, "Ubicación agregada"); }}>
              <input className="form-control" placeholder="Provincia" aria-label="Provincia" value={ubi.provincia} onChange={(e) => setUbi({ ...ubi, provincia: e.target.value })} />
              <input className="form-control" placeholder="Cantón" aria-label="Cantón" value={ubi.canton} onChange={(e) => setUbi({ ...ubi, canton: e.target.value })} />
              <input className="form-control" placeholder="Distrito" aria-label="Distrito" value={ubi.distrito} onChange={(e) => setUbi({ ...ubi, distrito: e.target.value })} />
              <button className="btn btn-primary">Agregar</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
