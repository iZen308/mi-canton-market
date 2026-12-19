import Swal from "sweetalert2";

export const toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2600,
  timerProgressBar: true,
});

export function showSuccess(title) {
  return toast.fire({ icon: "success", title });
}

export function showInfo(title) {
  return toast.fire({ icon: "info", title });
}

export function showError(error, fallback = "No fue posible completar la operación.") {
  const message = typeof error === "string" && error ? error : error?.message || fallback;
  return Swal.fire({
    icon: "error",
    title: "Ocurrió un error",
    text: message,
    confirmButtonText: "Ok",
    confirmButtonColor: "#446e9b",
  });
}

export function confirmDelete(name, what = "producto") {
  return Swal.fire({
    icon: "warning",
    title: `¿Eliminar ${what}?`,
    html: `Se eliminará <strong>${escapeHtml(name)}</strong> de forma permanente.`,
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#cd0200",
    reverseButtons: true,
    focusCancel: true,
  });
}

export function confirmAction({ title, text, confirmText = "Confirmar", icon = "question", danger = false }) {
  return Swal.fire({
    icon,
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: "Cancelar",
    confirmButtonColor: danger ? "#cd0200" : "#446e9b",
    reverseButtons: true,
  });
}

/** Ventana de PayPal simulada: el usuario confirma el pago con su correo. */
export function simulatePayPal(total, email) {
  return Swal.fire({
    title: "PayPal (simulación)",
    html: `<p class="mb-2">Cuenta: <strong>${escapeHtml(email)}</strong></p><p class="mb-0">Autorizar un pago de <strong>${escapeHtml(total)}</strong> a Mi Cantón Market.</p><p class="small text-muted mt-3 mb-0">Entorno de pruebas: no se realiza ningún cobro real.</p>`,
    showCancelButton: true,
    confirmButtonText: "Pagar con PayPal",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#003087",
    reverseButtons: true,
  });
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}
