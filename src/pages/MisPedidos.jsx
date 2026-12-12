import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { formatCRC, formatFechaHora } from '../lib/format.js';
import { METODOS_ENTREGA } from '../lib/constants.js';
import { Aviso, Cargando, EstadoChip, Vacio, useDatos } from '../components/ui.jsx';

const PASOS = ['pendiente', 'confirmado', 'entregado'];

function Progreso({ estado }) {
  if (estado === 'cancelado') return null;
  const indice = PASOS.indexOf(estado);
  return (
    <ol className="mt-3 flex items-center gap-2 text-xs" aria-label="Avance del pedido">
      {PASOS.map((p, i) => (
        <li key={p} className="flex flex-1 items-center gap-2">
          <span className={`h-2 flex-1 rounded-full ${i <= indice ? 'bg-monte-500' : 'bg-cafe-100'}`} />
          <span className={i <= indice ? 'font-semibold text-monte-700' : 'text-cafe-600'}>{p.charAt(0).toUpperCase() + p.slice(1)}</span>
        </li>
      ))}
    </ol>
  );
}

// RF-09: historial y estado de los pedidos del comprador.
export default function MisPedidos() {
  const { datos, cargando, error, recargar } = useDatos(() => api.listMisPedidos());
  const [errorAccion, setErrorAccion] = useState('');

  async function cancelar(id) {
    setErrorAccion('');
    try {
      await api.updatePedidoEstado(id, 'cancelado');
      recargar();
    } catch (e) {
      setErrorAccion(e.message);
    }
  }

  return (
    <div className="contenedor py-8">
      <h1 className="text-2xl font-bold">Mis pedidos</h1>
      <div className="mt-4 space-y-3">
        <Aviso>{error || errorAccion}</Aviso>
      </div>
      {cargando ? (
        <Cargando />
      ) : datos.length === 0 ? (
        <div className="mt-6">
          <Vacio titulo="Todavía no ha hecho pedidos">
            <Link to="/catalogo" className="btn-primario">Explorar el catálogo</Link>
          </Vacio>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {datos.map((p) => (
            <li key={p.id} className="tarjeta p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <Link to={`/emprendimiento/${p.id_emprendimiento}`} className="font-semibold hover:underline">{p.emprendimiento_nombre}</Link>
                  <p className="text-xs text-cafe-600">
                    Pedido del {formatFechaHora(p.fecha)} · {METODOS_ENTREGA.find((m) => m.valor === p.metodo_entrega)?.etiqueta}
                  </p>
                </div>
                <EstadoChip estado={p.estado} />
              </div>
              <ul className="mt-3 divide-y divide-cafe-100 text-sm">
                {p.detalles.map((d) => (
                  <li key={d.id_producto} className="flex justify-between py-1.5">
                    <Link to={`/producto/${d.id_producto}`} className="hover:underline">{d.cantidad} × {d.nombre}</Link>
                    <span>{formatCRC(d.subtotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex items-center justify-between">
                <span className="font-bold">Total {formatCRC(p.total)}</span>
                {p.estado === 'pendiente' && (
                  <button className="btn-peligro btn-sm" onClick={() => cancelar(p.id)}>Cancelar pedido</button>
                )}
              </div>
              <Progreso estado={p.estado} />
              {p.estado === 'entregado' && (
                <p className="mt-3 text-xs text-cafe-600">Puede calificar estos productos desde su página de detalle.</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
