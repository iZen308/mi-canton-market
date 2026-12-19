import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { EmptyState, FieldError, Loading } from "../../../components/ui";
import { useAuth } from "../../../contexts/AuthContext";
import { useCart } from "../../../contexts/CartContext";
import { showError, simulatePayPal } from "../../../lib/alert";
import { formatCRC } from "../../../lib/format";
import { useCatalog } from "../../catalog/useCatalog";
import { direccionTexto, guardarDireccion } from "../../profile/domain/address";
import { AddressForm } from "../../profile/ui/AddressForm";
import { userRepository } from "../../users/repository/userRepository";
import { METODOS_ENTREGA, armarPedidos, requiereDireccion, totalesCompra, validarCarrito } from "../domain/checkout";
import { METODOS_PAGO, TARJETA_RECHAZADA, marcaTarjeta, procesarPagoSimulado, validarPago } from "../domain/payment";
import { orderRepository } from "../repository/orderRepository";

// RF 4c y 5: entrega, impuestos, envío, pago simulado, direcciones y confirmación por correo.
export const CheckoutPage = () => {
  const { profile } = useAuth();
  const { items, clear } = useCart();
  const { productos, emprendimientos, loading } = useCatalog();
  const [entregas, setEntregas] = useState({});
  const [direccionId, setDireccionId] = useState("");
  const [nuevaDireccion, setNuevaDireccion] = useState(false);
  const [nota, setNota] = useState("");
  const [metodo, setMetodo] = useState("tarjeta");
  const [pago, setPago] = useState({ titular: "", numero: "", vencimiento: "", cvv: "", correo: "", telefono: "", comprobante: "" });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState(null);

  const productosPorId = useMemo(() => Object.fromEntries(productos.map((p) => [p.id, p])), [productos]);
  const erroresCarrito = loading ? [] : validarCarrito(items, productosPorId);
  const pedidos = loading || erroresCarrito.length ? [] : armarPedidos(items, productosPorId, entregas);
  const totales = totalesCompra(pedidos);
  const direcciones = profile?.direcciones || [];
  const direccion = direcciones.find((d) => d.id === direccionId) || direcciones.find((d) => d.predeterminada) || direcciones[0];
  const necesitaDireccion = requiereDireccion(pedidos);

  if (resultado) {
    return (
      <div className="card border-0 shadow-sm">
        <EmptyState icon="✅" title={`¡Compra confirmada! Pedido ${resultado.idCompra}`} text={`Pagó ${formatCRC(resultado.totales.total)}. Se crearon ${resultado.pedidos.length} pedido(s) y le enviamos la confirmación a ${profile.correo}.`}>
          <div className="d-flex gap-2 justify-content-center flex-wrap">
            <Link to="/mis-pedidos" className="btn btn-primary">Ver mis pedidos</Link>
            <Link to="/correos" className="btn btn-outline-primary">Ver el correo de confirmación</Link>
            <Link to="/catalogo" className="btn btn-outline-secondary">Seguir comprando</Link>
          </div>
        </EmptyState>
      </div>
    );
  }

  if (!items.length) return <Navigate to="/carrito" replace />;
  if (loading || !profile) return <Loading />;

  const cambiarPago = ({ target }) => {
    setPago((p) => ({ ...p, [target.name]: target.value }));
    setErrores((e) => ({ ...e, [target.name]: undefined }));
  };

  const guardarNuevaDireccion = async (d) => {
    const lista = guardarDireccion(direcciones, d);
    await userRepository.updateDirecciones(profile.id, lista);
    setDireccionId(lista.at(-1).id);
    setNuevaDireccion(false);
  };

  const confirmar = async () => {
    if (necesitaDireccion && !direccion) return showError("Agregue una dirección de envío.");
    const { valido, errores: e } = validarPago(metodo, pago);
    setErrores(e);
    if (!valido) return;
    if (metodo === "paypal") {
      const ok = await simulatePayPal(formatCRC(totales.total), pago.correo);
      if (!ok.isConfirmed) return;
    }
    setEnviando(true);
    try {
      const datosPago = procesarPagoSimulado(metodo, pago);
      const correosVendedores = Object.fromEntries(emprendimientos.map((x) => [x.id, { correo: x.correo_contacto }]));
      const r = await orderRepository.createCheckout({ comprador: profile, pedidos, pago: datosPago, direccion, nota, correosVendedores });
      clear();
      setResultado(r);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      showError(error);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <h1 className="h2 mb-4">Finalizar compra</h1>
      {erroresCarrito.length > 0 && (
        <div className="alert alert-danger">
          {erroresCarrito.map((e) => <div key={e}>{e}</div>)}
          <Link to="/carrito" className="alert-link">Revisar el carrito</Link>
        </div>
      )}
      <div className="row g-4">
        <div className="col-lg-8 vstack gap-4">
          <section className="card border-0 shadow-sm">
            <div className="card-header text-bg-primary py-3"><h2 className="h5 mb-0">1. Entrega</h2></div>
            <div className="card-body vstack gap-3">
              {pedidos.map((p) => (
                <div key={p.id_emprendimiento} className="border rounded-3 p-3">
                  <div className="d-flex justify-content-between flex-wrap gap-2">
                    <strong>{p.emprendimiento_nombre}</strong>
                    <span className="text-body-secondary small">{p.detalles.map((d) => `${d.cantidad} × ${d.nombre}`).join(", ")}</span>
                  </div>
                  <div className="d-flex flex-wrap gap-3 mt-2">
                    {p.opciones.map((op) => (
                      <div className="form-check" key={op}>
                        <input
                          className="form-check-input"
                          type="radio"
                          name={`entrega-${p.id_emprendimiento}`}
                          id={`entrega-${p.id_emprendimiento}-${op}`}
                          checked={p.metodo_entrega === op}
                          onChange={() => setEntregas({ ...entregas, [p.id_emprendimiento]: op })}
                        />
                        <label className="form-check-label" htmlFor={`entrega-${p.id_emprendimiento}-${op}`}>
                          {METODOS_ENTREGA[op]} ({op === "domicilio" ? formatCRC(Math.max(...p.detalles.map((d) => productosPorId[d.id_producto]?.envio?.costo_domicilio || 0))) : "gratis"})
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {necesitaDireccion && (
                <div>
                  <h3 className="h6">Dirección de envío</h3>
                  {direcciones.length > 0 && !nuevaDireccion && (
                    <div className="vstack gap-2">
                      {direcciones.map((d) => (
                        <label key={d.id} className={`border rounded-3 p-2 d-flex gap-2 ${direccion?.id === d.id ? "border-primary bg-primary-subtle" : ""}`}>
                          <input type="radio" className="form-check-input mt-1" name="direccion" checked={direccion?.id === d.id} onChange={() => setDireccionId(d.id)} />
                          <span><strong>{d.alias}</strong> · {direccionTexto(d)} · {d.telefono}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  {nuevaDireccion || direcciones.length === 0 ? (
                    <div className="border rounded-3 p-3 mt-2">
                      <AddressForm onSave={guardarNuevaDireccion} onCancel={direcciones.length ? () => setNuevaDireccion(false) : undefined} submitText="Guardar y usar esta dirección" />
                    </div>
                  ) : (
                    <button className="btn btn-link px-0" onClick={() => setNuevaDireccion(true)}>+ Agregar otra dirección</button>
                  )}
                </div>
              )}

              <div>
                <label className="form-label" htmlFor="nota">Nota para los emprendedores (opcional)</label>
                <textarea id="nota" className="form-control" rows="2" maxLength="300" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Horario de entrega, referencias…" />
              </div>
            </div>
          </section>

          <section className="card border-0 shadow-sm">
            <div className="card-header text-bg-primary py-3"><h2 className="h5 mb-0">2. Pago</h2></div>
            <div className="card-body">
              <div className="alert alert-warning small">
                <strong>Pago simulado.</strong> No se realiza ningún cobro. Tarjeta de prueba aprobada: <code>4242 4242 4242 4242</code>; rechazada: <code>{TARJETA_RECHAZADA.replace(/(\d{4})/g, "$1 ").trim()}</code>.
              </div>
              <div className="btn-group w-100 mb-3" role="group" aria-label="Método de pago">
                {Object.entries(METODOS_PAGO).map(([valor, etiqueta]) => (
                  <span key={valor} className="flex-fill d-flex">
                    <input type="radio" className="btn-check" name="metodo" id={`pago-${valor}`} checked={metodo === valor} onChange={() => { setMetodo(valor); setErrores({}); }} />
                    <label className="btn btn-outline-primary flex-fill" htmlFor={`pago-${valor}`}>{etiqueta}</label>
                  </span>
                ))}
              </div>

              {metodo === "tarjeta" && (
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label" htmlFor="titular">Nombre en la tarjeta</label>
                    <input id="titular" name="titular" autoComplete="cc-name" className={`form-control ${errores.titular ? "is-invalid" : ""}`} value={pago.titular} onChange={cambiarPago} />
                    <FieldError error={errores.titular} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="numero">Número de tarjeta</label>
                    <div className="input-group has-validation">
                      <input id="numero" name="numero" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" className={`form-control ${errores.numero ? "is-invalid" : ""}`} value={pago.numero} onChange={cambiarPago} />
                      <span className="input-group-text small">{marcaTarjeta(pago.numero)}</span>
                    </div>
                    <FieldError error={errores.numero} />
                  </div>
                  <div className="col-6 col-md-3">
                    <label className="form-label" htmlFor="vencimiento">Vence (MM/AA)</label>
                    <input id="vencimiento" name="vencimiento" autoComplete="cc-exp" placeholder="12/28" className={`form-control ${errores.vencimiento ? "is-invalid" : ""}`} value={pago.vencimiento} onChange={cambiarPago} />
                    <FieldError error={errores.vencimiento} />
                  </div>
                  <div className="col-6 col-md-3">
                    <label className="form-label" htmlFor="cvv">CVV</label>
                    <input id="cvv" name="cvv" inputMode="numeric" autoComplete="cc-csc" type="password" className={`form-control ${errores.cvv ? "is-invalid" : ""}`} value={pago.cvv} onChange={cambiarPago} />
                    <FieldError error={errores.cvv} />
                  </div>
                </div>
              )}
              {metodo === "paypal" && (
                <div>
                  <label className="form-label" htmlFor="correo">Correo de su cuenta PayPal</label>
                  <input id="correo" name="correo" type="email" className={`form-control ${errores.correo ? "is-invalid" : ""}`} value={pago.correo} onChange={cambiarPago} />
                  <FieldError error={errores.correo} />
                  <div className="form-text">Al confirmar se abrirá la ventana de PayPal simulada.</div>
                </div>
              )}
              {metodo === "sinpe" && (
                <div className="row g-3">
                  <div className="col-12 small text-body-secondary">Realice el SINPE Móvil al 8800-0000 (Mi Cantón Market) por {formatCRC(totales.total)} y escriba el comprobante.</div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="telefono">Teléfono que paga</label>
                    <input id="telefono" name="telefono" inputMode="numeric" className={`form-control ${errores.telefono ? "is-invalid" : ""}`} value={pago.telefono} onChange={cambiarPago} />
                    <FieldError error={errores.telefono} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="comprobante">Número de comprobante</label>
                    <input id="comprobante" name="comprobante" inputMode="numeric" className={`form-control ${errores.comprobante ? "is-invalid" : ""}`} value={pago.comprobante} onChange={cambiarPago} />
                    <FieldError error={errores.comprobante} />
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm sticky-lg-top summary-card">
            <div className="card-header text-bg-primary py-3"><h2 className="h5 mb-0">Resumen</h2></div>
            <div className="card-body">
              {pedidos.map((p) => (
                <div key={p.id_emprendimiento} className="small d-flex justify-content-between">
                  <span>{p.emprendimiento_nombre}</span>
                  <span>{formatCRC(p.total)}</span>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between"><span>Subtotal</span><span>{formatCRC(totales.subtotal)}</span></div>
              <div className="d-flex justify-content-between"><span>IVA (13 %)</span><span>{formatCRC(totales.impuesto)}</span></div>
              <div className="d-flex justify-content-between"><span>Envío</span><span>{formatCRC(totales.costo_envio)}</span></div>
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-bold"><span>Total</span><span>{formatCRC(totales.total)}</span></div>
              <button className="btn btn-primary btn-lg w-100 mt-3" disabled={enviando || !pedidos.length} onClick={confirmar}>
                {enviando ? "Procesando pago…" : `Pagar ${formatCRC(totales.total)}`}
              </button>
              <p className="small text-body-secondary mt-2 mb-0">Recibirá la confirmación en {profile.correo}.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
