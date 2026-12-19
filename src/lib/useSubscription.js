import { useEffect, useState } from "react";

/**
 * Se suscribe a datos en tiempo real (onSnapshot) mientras el componente está montado,
 * con el mismo manejo de errores del lab-05 (índice faltante, permisos).
 * `subscribe` recibe (onData, onError) y devuelve la función para cancelar.
 * `deps` identifica la consulta: si cambia, se vuelve a suscribir.
 */
export function useSubscription(subscribe, deps = []) {
  const key = JSON.stringify(deps);
  const [state, setState] = useState({ key: null, data: null, error: "" });

  useEffect(() => {
    if (!subscribe) return undefined;
    return subscribe(
      (data) => setState({ key, data, error: "" }),
      (cause) => {
        console.error(cause);
        const error =
          cause?.code === "failed-precondition"
            ? "Falta crear el índice de Firestore. Abra el enlace mostrado en la consola del navegador o publique firestore.indexes.json."
            : cause?.code === "permission-denied"
              ? "No tiene permisos para ver esta información (revise las reglas de Firestore)."
              : "No fue posible leer los datos.";
        setState({ key, data: null, error });
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, Boolean(subscribe)]);

  if (!subscribe) return { data: null, loading: false, error: "" };
  const vigente = state.key === key;
  return { data: vigente ? state.data : null, loading: !vigente, error: vigente ? state.error : "" };
}
