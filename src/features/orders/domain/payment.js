// Pago simulado (RF 5a). No se procesa ningún cobro real ni se guarda el número de tarjeta:
// solo se validan los datos y se genera una referencia de prueba.

export const METODOS_PAGO = {
  tarjeta: "Tarjeta de crédito o débito",
  paypal: "PayPal",
  sinpe: "SINPE Móvil",
};

// Tarjeta de prueba que simula un rechazo del banco.
export const TARJETA_RECHAZADA = "4000000000000002";

export const soloDigitos = (v) => String(v ?? "").replace(/\D/g, "");

/** Algoritmo de Luhn, el mismo que usan los bancos para validar el número de tarjeta. */
export function luhn(numero) {
  const digitos = soloDigitos(numero);
  if (digitos.length < 13 || digitos.length > 19) return false;
  let suma = 0;
  let doble = false;
  for (let i = digitos.length - 1; i >= 0; i--) {
    let d = Number(digitos[i]);
    if (doble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    suma += d;
    doble = !doble;
  }
  return suma % 10 === 0;
}

export function marcaTarjeta(numero) {
  const n = soloDigitos(numero);
  if (/^4/.test(n)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(n)) return "Mastercard";
  if (/^3[47]/.test(n)) return "American Express";
  return "Tarjeta";
}

export function vencimientoValido(valor, hoy = new Date()) {
  const m = String(valor ?? "").match(/^(\d{2})\s*\/\s*(\d{2})$/);
  if (!m) return false;
  const mes = Number(m[1]);
  const anio = 2000 + Number(m[2]);
  if (mes < 1 || mes > 12) return false;
  return anio > hoy.getFullYear() || (anio === hoy.getFullYear() && mes >= hoy.getMonth() + 1);
}

export function validarPago(metodo, datos = {}, hoy = new Date()) {
  const errores = {};
  if (metodo === "tarjeta") {
    if (String(datos.titular ?? "").trim().length < 3) errores.titular = "Escriba el nombre como aparece en la tarjeta.";
    if (!luhn(datos.numero)) errores.numero = "El número de tarjeta no es válido.";
    if (!vencimientoValido(datos.vencimiento, hoy)) errores.vencimiento = "Use el formato MM/AA y una fecha vigente.";
    const cvv = soloDigitos(datos.cvv);
    const largo = marcaTarjeta(datos.numero) === "American Express" ? 4 : 3;
    if (cvv.length !== largo) errores.cvv = `El código de seguridad tiene ${largo} dígitos.`;
  } else if (metodo === "paypal") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(datos.correo ?? "").trim())) errores.correo = "Escriba el correo de su cuenta de PayPal.";
  } else if (metodo === "sinpe") {
    if (soloDigitos(datos.telefono).length !== 8) errores.telefono = "El teléfono debe tener 8 dígitos.";
    if (soloDigitos(datos.comprobante).length < 6) errores.comprobante = "Escriba el número de comprobante (al menos 6 dígitos).";
  } else {
    errores.metodo = "Elija un método de pago.";
  }
  return { errores, valido: Object.keys(errores).length === 0 };
}

const referencia = () => `SIM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

/**
 * Simula la autorización del pago. Devuelve los datos que se guardan en el pedido,
 * sin el número completo de la tarjeta ni el CVV.
 */
export function procesarPagoSimulado(metodo, datos) {
  const { valido, errores } = validarPago(metodo, datos);
  if (!valido) throw new Error(Object.values(errores)[0]);
  if (metodo === "tarjeta") {
    if (soloDigitos(datos.numero) === TARJETA_RECHAZADA) throw new Error("El banco rechazó la tarjeta (simulación). Pruebe con otra.");
    const numero = soloDigitos(datos.numero);
    return { metodo, estado: "aprobado", referencia: referencia(), ultimos4: numero.slice(-4), marca: marcaTarjeta(numero) };
  }
  if (metodo === "paypal") return { metodo, estado: "aprobado", referencia: referencia(), cuenta: String(datos.correo).trim() };
  return { metodo, estado: "aprobado", referencia: referencia(), telefono: soloDigitos(datos.telefono), comprobante: soloDigitos(datos.comprobante) };
}

export function describirPago(pago) {
  if (!pago) return "";
  if (pago.metodo === "tarjeta") return `${pago.marca || "Tarjeta"} terminada en ${pago.ultimos4}`;
  if (pago.metodo === "paypal") return `PayPal (${pago.cuenta || ""})`;
  if (pago.metodo === "sinpe") return `SINPE Móvil${pago.comprobante ? `, comprobante ${pago.comprobante}` : ""}`;
  return pago.metodo;
}
