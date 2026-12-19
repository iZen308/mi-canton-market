// Correo de confirmación del pedido (RF 5c). Usa el formato de la extensión oficial
// "Trigger Email from Firestore": un documento en la colección `mail` con `to` y `message`.
import { formatCRC } from "../../../lib/format";
import { METODOS_ENTREGA } from "./checkout";
import { describirPago } from "./payment";

const fila = (izq, der, fuerte = false) =>
  `<tr><td style="padding:4px 0">${izq}</td><td style="padding:4px 0;text-align:right">${fuerte ? `<strong>${der}</strong>` : der}</td></tr>`;

export function correoConfirmacion({ comprador, pedidos, pago, totales, idCompra }) {
  const bloques = pedidos
    .map(
      (p) => `
      <h3 style="margin:16px 0 4px">${p.emprendimiento_nombre}</h3>
      <p style="margin:0 0 8px;color:#666">${METODOS_ENTREGA[p.metodo_entrega]}${p.direccion ? `: ${p.direccion.senas}, ${p.direccion.distrito}, ${p.direccion.canton}` : ""}</p>
      <table style="width:100%;border-collapse:collapse">${p.detalles.map((d) => fila(`${d.cantidad} × ${d.nombre}`, formatCRC(d.subtotal))).join("")}</table>`,
    )
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px">
      <h2 style="color:#446e9b">¡Gracias por su compra, ${comprador.nombre}!</h2>
      <p>Recibimos su pedido <strong>${idCompra}</strong>. Cada emprendedor le confirmará la preparación y el envío.</p>
      ${bloques}
      <hr/>
      <table style="width:100%">
        ${fila("Subtotal", formatCRC(totales.subtotal))}
        ${fila("IVA (13 %)", formatCRC(totales.impuesto))}
        ${fila("Envío", formatCRC(totales.costo_envio))}
        ${fila("Total pagado", formatCRC(totales.total), true)}
      </table>
      <p style="color:#666">Pago: ${describirPago(pago)} · Referencia ${pago.referencia} (pago simulado).</p>
      <p style="color:#666">Mi Cantón Market · Comercio local de los cantones de Costa Rica</p>
    </div>`;

  const text = `Gracias por su compra. Pedido ${idCompra}. Total pagado: ${formatCRC(totales.total)}. Referencia de pago ${pago.referencia}.`;

  return { subject: `Confirmación de su pedido ${idCompra} - Mi Cantón Market`, html, text };
}

export function correoNuevoPedido({ pedido, comprador }) {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px">
      <h2 style="color:#446e9b">Tiene un pedido nuevo</h2>
      <p><strong>${comprador.nombre} ${comprador.apellidos}</strong> compró en ${pedido.emprendimiento_nombre}:</p>
      <ul>${pedido.detalles.map((d) => `<li>${d.cantidad} × ${d.nombre}</li>`).join("")}</ul>
      <p>Entrega: ${METODOS_ENTREGA[pedido.metodo_entrega]}. Total: <strong>${formatCRC(pedido.total)}</strong>.</p>
      <p>Ingrese a su panel de Mi Cantón Market para aceptarlo y escribirle al comprador.</p>
    </div>`;
  return { subject: `Pedido nuevo en ${pedido.emprendimiento_nombre}`, html, text: `Pedido nuevo por ${formatCRC(pedido.total)}.` };
}
