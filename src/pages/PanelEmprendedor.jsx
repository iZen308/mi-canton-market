import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCRC, formatFechaHora } from '../lib/format.js';
import { METODOS_ENTREGA, TRANSICIONES_PEDIDO, ETIQUETA_ESTADO } from '../lib/constants.js';
import { resumenVentas } from '../services/logic.js';
import { Aviso, Cargando, EstadoChip, Estrellas, Pestanas, SelectorImagen, Vacio, useDatos } from '../components/ui.jsx';

export default function PanelEmprendedor() {
  const { usuario } = useAuth();
  const { datos: emp, cargando, recargar } = useDatos(() => api.getMiEmprendimiento(), [usuario.rol]);

  if (cargando) return <Cargando />;

  if (!emp) {
    return (
      <div className="contenedor py-8">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-2xl font-bold">Registre su emprendimiento</h1>
          <p className="mt-1 text-cafe-600">
            Complete los datos de su negocio. El equipo de Mi Cantón Market lo revisará y, al aprobarlo, podrá publicar productos.
          </p>
          <FormularioEmprendimiento alGuardar={recargar} />
        </div>
      </div>
    );
  }

  if (emp.estado !== 'aprobado') {
    return (
      <div className="contenedor py-8">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="tarjeta p-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">{emp.nombre}</h1>
              <EstadoChip estado={emp.estado} />
            </div>
            <p className="mt-2 text-cafe-700">
              {emp.estado === 'pendiente'
                ? 'Su solicitud está en revisión. Le avisaremos aquí mismo cuando el administrador la apruebe.'
                : 'Su solicitud fue rechazada. Revise y actualice los datos, o escriba al administrador para más información.'}
            </p>
          </div>
          <FormularioEmprendimiento emprendimiento={emp} alGuardar={recargar} />
        </div>
      </div>
    );
  }

  return <Tablero emp={emp} recargarEmp={recargar} />;
}

function Tablero({ emp, recargarEmp }) {
  const location = useLocation();
  const [pestana, setPestana] = useState(location.state?.pestana || 'pedidos');
  const productos = useDatos(() => api.listProductos({ id_emprendimiento: emp.id, incluirInactivos: true }), [emp.id]);
  const pedidos = useDatos(() => api.listPedidosEmprendimiento(emp.id), [emp.id]);
  const pendientes = pedidos.datos?.filter((p) => p.estado === 'pendiente').length || 0;

  return (
    <div className="contenedor py-8">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <img src={emp.logo_url || '/favicon.svg'} alt="" className="h-14 w-14 rounded-xl object-cover" />
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{emp.nombre}</h1>
          <p className="text-sm text-cafe-600">📍 {emp.canton}, {emp.distrito} · <Link to={`/emprendimiento/${emp.id}`} className="underline">Ver página pública</Link></p>
        </div>
        <Link to="/panel/producto/nuevo" className="btn-acento">+ Nuevo producto</Link>
      </div>

      <Pestanas
        activa={pestana}
        onChange={setPestana}
        pestanas={[
          { id: 'pedidos', etiqueta: 'Pedidos', contador: pendientes },
          { id: 'productos', etiqueta: 'Productos' },
          { id: 'ventas', etiqueta: 'Ventas' },
          { id: 'datos', etiqueta: 'Datos del negocio' },
        ]}
      />

      {pestana === 'productos' && <ListaProductos {...productos} />}
      {pestana === 'pedidos' && <ListaPedidos {...pedidos} />}
      {pestana === 'ventas' && (pedidos.cargando ? <Cargando /> : <Ventas pedidos={pedidos.datos || []} />)}
      {pestana === 'datos' && <FormularioEmprendimiento emprendimiento={emp} alGuardar={recargarEmp} />}
    </div>
  );
}

// RF-04: gestión de productos.
function ListaProductos({ datos, cargando, error, recargar }) {
  const [errorAccion, setErrorAccion] = useState('');
  if (cargando) return <Cargando />;
  if (!datos.length) {
    return (
      <Vacio titulo="Aún no tiene productos" texto="Publique su primer producto con fotos, precio y existencias.">
        <Link to="/panel/producto/nuevo" className="btn-primario">Publicar producto</Link>
      </Vacio>
    );
  }

  async function accion(fn) {
    setErrorAccion('');
    try {
      await fn();
      recargar();
    } catch (e) {
      setErrorAccion(e.message);
    }
  }

  return (
    <div className="space-y-3">
      <Aviso>{error || errorAccion}</Aviso>
      <div className="tarjeta overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-cafe-100 text-xs uppercase text-cafe-600">
            <tr>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Existencias</th>
              <th className="px-4 py-3">Calificación</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cafe-100">
            {datos.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.imagen_url || '/favicon.svg'} alt="" className="h-10 w-12 rounded-lg object-cover" />
                    <span className="font-medium">{p.nombre}</span>
                  </div>
                </td>
                <td className="px-4 py-3">{formatCRC(p.precio)}</td>
                <td className={`px-4 py-3 ${p.existencias < 5 ? 'font-semibold text-teja-600' : ''}`}>{p.existencias}</td>
                <td className="px-4 py-3"><Estrellas valor={p.calificacion_prom} total={p.num_resenas} /></td>
                <td className="px-4 py-3">
                  <span className={`chip ${p.activo ? 'bg-monte-100 text-monte-800' : 'bg-cafe-100 text-cafe-700'}`}>{p.activo ? 'Visible' : 'Oculto'}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Link to={`/panel/producto/${p.id}`} className="btn-secundario btn-sm">Editar</Link>{' '}
                  <button className="btn-secundario btn-sm" onClick={() => accion(() => api.updateProducto(p.id, { activo: !p.activo }))}>
                    {p.activo ? 'Ocultar' : 'Mostrar'}
                  </button>{' '}
                  <button
                    className="btn-peligro btn-sm"
                    onClick={() => window.confirm(`¿Eliminar "${p.nombre}"? Esta acción no se puede deshacer.`) && accion(() => api.deleteProducto(p.id))}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// RF-08: el emprendedor cambia el estado de los pedidos.
function ListaPedidos({ datos, cargando, error, recargar }) {
  const [filtro, setFiltro] = useState('activos');
  const [errorAccion, setErrorAccion] = useState('');
  if (cargando) return <Cargando />;

  const lista = datos.filter((p) => (filtro === 'activos' ? ['pendiente', 'confirmado'].includes(p.estado) : true));

  async function cambiar(id, estado) {
    setErrorAccion('');
    try {
      await api.updatePedidoEstado(id, estado);
      recargar();
    } catch (e) {
      setErrorAccion(e.message);
    }
  }

  const etiquetaAccion = { confirmado: 'Confirmar', entregado: 'Marcar entregado', cancelado: 'Cancelar' };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button className={filtro === 'activos' ? 'btn-primario btn-sm' : 'btn-secundario btn-sm'} onClick={() => setFiltro('activos')}>Por atender</button>
        <button className={filtro === 'todos' ? 'btn-primario btn-sm' : 'btn-secundario btn-sm'} onClick={() => setFiltro('todos')}>Todos</button>
      </div>
      <Aviso>{error || errorAccion}</Aviso>
      {lista.length === 0 ? (
        <Vacio titulo={filtro === 'activos' ? 'No hay pedidos por atender' : 'Aún no ha recibido pedidos'} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {lista.map((p) => (
            <li key={p.id} className="tarjeta flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{p.comprador_nombre}</p>
                  <p className="text-xs text-cafe-600">{formatFechaHora(p.fecha)} · {p.comprador_telefono}</p>
                </div>
                <EstadoChip estado={p.estado} />
              </div>
              <ul className="mt-3 text-sm">
                {p.detalles.map((d) => (
                  <li key={d.id_producto} className="flex justify-between py-0.5">
                    <span>{d.cantidad} × {d.nombre}</span>
                    <span>{formatCRC(d.subtotal)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm"><b>Entrega:</b> {METODOS_ENTREGA.find((m) => m.valor === p.metodo_entrega)?.etiqueta}</p>
              {p.nota && <p className="mt-1 rounded-lg bg-cafe-50 p-2 text-sm text-cafe-700">“{p.nota}”</p>}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                <span className="text-lg font-bold">{formatCRC(p.total)}</span>
                <div className="flex gap-2">
                  {TRANSICIONES_PEDIDO[p.estado].map((siguiente) => (
                    <button
                      key={siguiente}
                      className={siguiente === 'cancelado' ? 'btn-peligro btn-sm' : 'btn-primario btn-sm'}
                      onClick={() => cambiar(p.id, siguiente)}
                      title={`Cambiar a ${ETIQUETA_ESTADO[siguiente]}`}
                    >
                      {etiquetaAccion[siguiente]}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// RF-11: resumen de ventas por periodo y productos más vendidos.
function Ventas({ pedidos }) {
  const [dias, setDias] = useState(30);
  const r = resumenVentas(pedidos, { dias });
  const maximo = Math.max(1, ...r.masVendidos.map((m) => m.unidades));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <label htmlFor="periodo" className="text-sm font-medium">Periodo:</label>
        <select id="periodo" className="input w-auto" value={dias} onChange={(e) => setDias(Number(e.target.value))}>
          <option value={7}>Últimos 7 días</option>
          <option value={30}>Últimos 30 días</option>
          <option value={90}>Últimos 90 días</option>
          <option value={0}>Todo el historial</option>
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Total vendido', formatCRC(r.totalVendido)],
          ['Pedidos entregados', r.pedidosEntregados],
          ['Ticket promedio', formatCRC(r.ticketPromedio)],
          ['Pedidos en el periodo', r.pedidosPeriodo],
        ].map(([t, v]) => (
          <div key={t} className="tarjeta p-5">
            <p className="text-sm text-cafe-600">{t}</p>
            <p className="mt-1 text-2xl font-extrabold">{v}</p>
          </div>
        ))}
      </div>
      <div className="tarjeta p-5">
        <h3 className="font-semibold">Productos más vendidos</h3>
        <p className="text-xs text-cafe-600">Unidades de pedidos entregados en el periodo</p>
        {r.masVendidos.length === 0 ? (
          <p className="mt-4 text-sm text-cafe-600">Sin ventas entregadas en este periodo.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {r.masVendidos.map((m) => (
              <li key={m.id}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{m.nombre}</span>
                  <span>{m.unidades} u · {formatCRC(m.monto)}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-cafe-100">
                  <div className="h-2 rounded-full bg-monte-500" style={{ width: `${(m.unidades / maximo) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// RF-03: registro y edición del emprendimiento.
function FormularioEmprendimiento({ emprendimiento, alGuardar }) {
  const { datos: ubicaciones } = useDatos(() => api.listUbicaciones());
  const [f, setF] = useState({
    nombre: emprendimiento?.nombre || '',
    descripcion: emprendimiento?.descripcion || '',
    telefono_contacto: emprendimiento?.telefono_contacto || '',
    id_ubicacion: emprendimiento?.id_ubicacion || '',
    logo_url: emprendimiento?.logo_url || '',
  });
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function guardar(e) {
    e.preventDefault();
    setEnviando(true);
    setError('');
    setMensaje('');
    try {
      if (emprendimiento) {
        await api.updateEmprendimiento(emprendimiento.id, f);
        setMensaje('Datos actualizados.');
      } else {
        await api.createEmprendimiento(f);
      }
      alGuardar();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={guardar} className="tarjeta mt-6 space-y-4 p-6">
      <div>
        <label className="label" htmlFor="e-nombre">Nombre comercial</label>
        <input id="e-nombre" className="input" required maxLength={80} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
      </div>
      <div>
        <label className="label" htmlFor="e-desc">Descripción</label>
        <textarea id="e-desc" className="input min-h-24" maxLength={500} value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="e-tel">Teléfono o WhatsApp</label>
          <input id="e-tel" className="input" required value={f.telefono_contacto} onChange={(e) => setF({ ...f, telefono_contacto: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="e-ubi">Ubicación</label>
          <select id="e-ubi" className="input" required value={f.id_ubicacion} onChange={(e) => setF({ ...f, id_ubicacion: e.target.value })}>
            <option value="">Seleccione cantón y distrito</option>
            {ubicaciones?.map((u) => (
              <option key={u.id} value={u.id}>{u.canton}, {u.distrito} ({u.provincia})</option>
            ))}
          </select>
        </div>
      </div>
      <SelectorImagen etiqueta="Logotipo" valor={f.logo_url} onChange={(url) => setF({ ...f, logo_url: url })} />
      <Aviso>{error}</Aviso>
      <Aviso tipo="exito">{mensaje}</Aviso>
      <button className="btn-primario" disabled={enviando}>{emprendimiento ? 'Guardar cambios' : 'Enviar solicitud'}</button>
    </form>
  );
}
