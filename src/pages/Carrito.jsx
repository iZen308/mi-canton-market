import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCRC } from '../lib/format.js';
import { METODOS_ENTREGA } from '../lib/constants.js';
import { Aviso, Vacio } from '../components/ui.jsx';

// RF-06 y RF-07: carrito y confirmación del pedido.
export default function Carrito() {
  const { items, cambiarCantidad, quitar, vaciar, total } = useCart();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [metodo, setMetodo] = useState('retiro');
  const [nota, setNota] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [creados, setCreados] = useState(null);

  const emprendimientos = [...new Set(items.map((i) => i.emprendimiento_nombre))];

  async function confirmar() {
    if (!usuario) return navigate('/ingresar', { state: { desde: '/carrito' } });
    setEnviando(true);
    setError('');
    try {
      const pedidos = await api.createPedidos(items, { metodo_entrega: metodo, nota });
      vaciar();
      setCreados(pedidos);
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  }

  if (creados) {
    return (
      <div className="contenedor py-10">
        <Vacio
          titulo={creados.length > 1 ? `¡Listo! Se crearon ${creados.length} pedidos` : '¡Pedido enviado!'}
          texto="Cada emprendedor recibió su pedido y le confirmará la disponibilidad. Puede seguir el estado en Mis pedidos."
        >
          <div className="flex gap-2">
            <Link to="/mis-pedidos" className="btn-primario">Ver mis pedidos</Link>
            <Link to="/catalogo" className="btn-secundario">Seguir comprando</Link>
          </div>
        </Vacio>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="contenedor py-10">
        <Vacio titulo="Su carrito está vacío" texto="Explore el catálogo y agregue productos de los emprendedores de su zona.">
          <Link to="/catalogo" className="btn-primario">Ir al catálogo</Link>
        </Vacio>
      </div>
    );
  }

  return (
    <div className="contenedor py-8">
      <h1 className="text-2xl font-bold">Carrito</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <ul className="space-y-3">
          {items.map((i) => (
            <li key={i.id_producto} className="tarjeta flex gap-4 p-4">
              <img src={i.imagen_url} alt="" className="h-20 w-24 flex-none rounded-xl object-cover" />
              <div className="flex flex-1 flex-col">
                <p className="text-xs font-medium uppercase text-monte-600">{i.emprendimiento_nombre}</p>
                <Link to={`/producto/${i.id_producto}`} className="font-semibold hover:underline">{i.nombre}</Link>
                <span className="text-sm text-cafe-600">{formatCRC(i.precio)} c/u</span>
                <div className="mt-auto flex items-center gap-3 pt-2">
                  <div className="flex items-center rounded-lg border border-cafe-200">
                    <button className="px-2.5 py-1" aria-label={`Menos ${i.nombre}`} onClick={() => cambiarCantidad(i.id_producto, i.cantidad - 1)}>−</button>
                    <span className="w-8 text-center text-sm font-semibold">{i.cantidad}</span>
                    <button className="px-2.5 py-1" aria-label={`Más ${i.nombre}`} onClick={() => cambiarCantidad(i.id_producto, i.cantidad + 1)}>+</button>
                  </div>
                  <button className="text-sm text-red-700 hover:underline" onClick={() => quitar(i.id_producto)}>Quitar</button>
                </div>
              </div>
              <p className="font-bold">{formatCRC(i.precio * i.cantidad)}</p>
            </li>
          ))}
        </ul>

        <aside className="tarjeta h-fit space-y-4 p-5">
          <h2 className="text-lg font-bold">Resumen</h2>
          <fieldset>
            <legend className="label">Método de entrega</legend>
            <div className="space-y-2">
              {METODOS_ENTREGA.map((m) => (
                <label key={m.valor} className="flex items-center gap-2 text-sm">
                  <input type="radio" name="metodo" value={m.valor} checked={metodo === m.valor} onChange={() => setMetodo(m.valor)} className="accent-monte-600" />
                  {m.etiqueta}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label className="label" htmlFor="nota">Nota para el emprendedor (opcional)</label>
            <textarea id="nota" className="input min-h-20" maxLength={300} placeholder="Dirección, horario o indicaciones" value={nota} onChange={(e) => setNota(e.target.value)} />
          </div>
          {emprendimientos.length > 1 && (
            <Aviso tipo="info">Su compra incluye {emprendimientos.length} emprendimientos: se creará un pedido para cada uno.</Aviso>
          )}
          <div className="flex items-center justify-between border-t border-cafe-100 pt-4">
            <span className="font-medium">Total</span>
            <span className="text-2xl font-extrabold">{formatCRC(total)}</span>
          </div>
          <p className="text-xs text-cafe-600">El pago y la entrega se coordinan directamente con cada emprendedor.</p>
          <Aviso>{error}</Aviso>
          <button className="btn-primario w-full py-3" disabled={enviando} onClick={confirmar}>
            {enviando ? 'Enviando…' : usuario ? 'Confirmar pedido' : 'Ingresar para confirmar'}
          </button>
        </aside>
      </div>
    </div>
  );
}
