/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";

const CLAVE = "mcm_carrito_v2";
const CartContext = createContext();

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || [];
  } catch {
    return [];
  }
}

// Carrito de compras (RF 4a y 4b), persistente en el navegador.
export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(leer);

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(items));
  }, [items]);

  const add = (product, cantidad = 1) =>
    setItems((prev) => {
      const existe = prev.find((i) => i.id_producto === product.id);
      if (existe) {
        return prev.map((i) =>
          i.id_producto === product.id ? { ...i, cantidad: Math.min(i.cantidad + cantidad, product.existencias) } : i,
        );
      }
      return [
        ...prev,
        {
          id_producto: product.id,
          nombre: product.nombre,
          precio: product.precio,
          imagen: product.imagenes?.[0] || "",
          emprendimiento_nombre: product.emprendimiento_nombre,
          id_emprendimiento: product.id_emprendimiento,
          existencias: product.existencias,
          cantidad: Math.min(cantidad, product.existencias),
        },
      ];
    });

  const setQuantity = (id, cantidad) =>
    setItems((prev) => prev.map((i) => (i.id_producto === id ? { ...i, cantidad: Math.max(1, Math.min(cantidad, i.existencias)) } : i)));

  const remove = (id) => setItems((prev) => prev.filter((i) => i.id_producto !== id));
  const clear = () => setItems([]);

  const total = items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  const units = items.reduce((acc, i) => acc + i.cantidad, 0);

  return (
    <CartContext.Provider value={{ items, add, setQuantity, remove, clear, total, units }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
