import { useCallback, useEffect, useRef, useState } from 'react';
import { ETIQUETA_ESTADO } from '../lib/constants.js';
import { api } from '../services/api.js';

/** Carga datos asíncronos con estados de carga y error. */
export function useDatos(cargar, deps = []) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      setDatos(await cargar());
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, deps);
  useEffect(() => {
    recargar();
  }, [recargar]);
  return { datos, error, cargando, recargar, setDatos };
}

export function Estrellas({ valor = 0, total, tamano = 'text-sm' }) {
  const lleno = Math.round(valor);
  return (
    <span className={`inline-flex items-center gap-1 ${tamano}`} aria-label={`${valor} de 5 estrellas`}>
      <span className="tracking-tight text-amber-500">
        {'★'.repeat(lleno)}
        <span className="text-cafe-200">{'★'.repeat(5 - lleno)}</span>
      </span>
      {total != null && <span className="text-xs text-cafe-600">({total})</span>}
    </span>
  );
}

export function SelectorEstrellas({ valor, onChange }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Calificación">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={valor === n}
          aria-label={`${n} estrellas`}
          onClick={() => onChange(n)}
          className={`text-2xl leading-none ${n <= valor ? 'text-amber-500' : 'text-cafe-200'} hover:scale-110`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

const COLOR_ESTADO = {
  pendiente: 'bg-amber-100 text-amber-800',
  confirmado: 'bg-sky-100 text-sky-800',
  entregado: 'bg-monte-100 text-monte-800',
  cancelado: 'bg-red-100 text-red-700',
  aprobado: 'bg-monte-100 text-monte-800',
  rechazado: 'bg-red-100 text-red-700',
  activo: 'bg-monte-100 text-monte-800',
  suspendido: 'bg-red-100 text-red-700',
};

export function EstadoChip({ estado }) {
  return <span className={`chip ${COLOR_ESTADO[estado] || 'bg-cafe-100 text-cafe-700'}`}>{ETIQUETA_ESTADO[estado] || estado}</span>;
}

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-cafe-600" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-cafe-200 border-t-monte-600" />
      {texto}
    </div>
  );
}

export function Vacio({ titulo, texto, children }) {
  return (
    <div className="tarjeta flex flex-col items-center gap-2 px-6 py-12 text-center">
      <p className="text-lg font-semibold text-cafe-800">{titulo}</p>
      {texto && <p className="max-w-md text-sm text-cafe-600">{texto}</p>}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function Aviso({ tipo = 'error', children }) {
  if (!children) return null;
  const estilos = {
    error: 'border-red-200 bg-red-50 text-red-800',
    exito: 'border-monte-100 bg-monte-50 text-monte-800',
    info: 'border-cafe-200 bg-cafe-100 text-cafe-800',
  };
  return (
    <div role={tipo === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm ${estilos[tipo]}`}>
      {children}
    </div>
  );
}

/** Selector de imagen: sube a Storage (o la convierte en modo demo) y devuelve la URL. */
export function SelectorImagen({ valor, onChange, etiqueta = 'Imagen' }) {
  const input = useRef(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState('');

  async function alElegir(e) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setSubiendo(true);
    setError('');
    try {
      onChange(await api.uploadImagen(archivo));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubiendo(false);
      e.target.value = '';
    }
  }

  return (
    <div>
      <span className="label">{etiqueta}</span>
      <div className="flex items-center gap-4">
        <div className="h-24 w-32 overflow-hidden rounded-xl border border-cafe-200 bg-cafe-100">
          {valor ? <img src={valor} alt="Vista previa" className="h-full w-full object-cover" /> : null}
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" className="btn-secundario btn-sm" onClick={() => input.current?.click()} disabled={subiendo}>
            {subiendo ? 'Subiendo…' : valor ? 'Cambiar imagen' : 'Elegir imagen'}
          </button>
          {valor && (
            <button type="button" className="text-xs text-red-700 hover:underline" onClick={() => onChange('')}>
              Quitar imagen
            </button>
          )}
        </div>
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={alElegir} />
      </div>
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function Pestanas({ pestanas, activa, onChange }) {
  return (
    <div className="mb-6 flex gap-1 overflow-x-auto border-b border-cafe-200" role="tablist">
      {pestanas.map((p) => (
        <button
          key={p.id}
          role="tab"
          aria-selected={activa === p.id}
          onClick={() => onChange(p.id)}
          className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            activa === p.id ? 'border-monte-600 text-monte-700' : 'border-transparent text-cafe-600 hover:text-cafe-800'
          }`}
        >
          {p.etiqueta}
          {p.contador ? <span className="ml-2 rounded-full bg-teja-500 px-1.5 py-0.5 text-[10px] text-white">{p.contador}</span> : null}
        </button>
      ))}
    </div>
  );
}
