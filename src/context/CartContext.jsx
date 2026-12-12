import { createContext, useContext, useEffect, useState } from 'react';

const CLAVE = 'mcm_carrito_v1';
const CartContext = createContext(null);

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || [];
  } catch {
    return [];
  }
}

// RF-06: carrito persistente en el navegador.
export function CartProvider({ children }) {
  const [items, setItems] = useState(leer);

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(items));
  }, [items]);

  const agregar = (producto, cantidad = 1) =>
    setItems((prev) => {
      const existe = prev.find((i) => i.id_producto === producto.id);
      if (existe) {
        return prev.map((i) =>
          i.id_producto === producto.id
            ? { ...i, cantidad: Math.min(i.cantidad + cantidad, producto.existencias) }
            : i,
        );
      }
      return [
        ...prev,
        {
          id_producto: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          imagen_url: producto.imagen_url,
          emprendimiento_nombre: producto.emprendimiento_nombre,
          existencias: producto.existencias,
          cantidad: Math.min(cantidad, producto.existencias),
        },
      ];
    });

  const cambiarCantidad = (id, cantidad) =>
    setItems((prev) =>
      prev.map((i) => (i.id_producto === id ? { ...i, cantidad: Math.max(1, Math.min(cantidad, i.existencias)) } : i)),
    );
  const quitar = (id) => setItems((prev) => prev.filter((i) => i.id_producto !== id));
  const vaciar = () => setItems([]);

  const total = items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  const unidades = items.reduce((acc, i) => acc + i.cantidad, 0);

  return (
    <CartContext.Provider value={{ items, agregar, cambiarCantidad, quitar, vaciar, total, unidades }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
