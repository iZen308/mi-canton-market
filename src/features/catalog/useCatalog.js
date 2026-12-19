import { useEffect, useMemo, useState } from "react";
import { businessRepository } from "../businesses/repository/businessRepository";
import { productRepository } from "../products/repository/productRepository";
import { catalogRepository } from "./repository/catalogRepository";

/**
 * Datos de referencia en tiempo real: categorías, ubicaciones, emprendimientos aprobados
 * y productos aprobados, ya combinados para mostrar cantón, distrito y categoría.
 */
export function useCatalog({ includeProducts = true } = {}) {
  const [categorias, setCategorias] = useState(null);
  const [ubicaciones, setUbicaciones] = useState(null);
  const [emprendimientos, setEmprendimientos] = useState(null);
  const [productos, setProductos] = useState(includeProducts ? null : []);
  const [error, setError] = useState("");

  useEffect(() => {
    const onError = (e) => {
      console.error(e);
      setError("No fue posible leer el catálogo.");
    };
    const subs = [
      catalogRepository.subscribeCategorias(setCategorias, onError),
      catalogRepository.subscribeUbicaciones(setUbicaciones, onError),
      businessRepository.subscribeApproved(setEmprendimientos, onError),
    ];
    if (includeProducts) subs.push(productRepository.subscribeCatalog(setProductos, onError));
    return () => subs.forEach((cancel) => cancel());
  }, [includeProducts]);

  const loading = !categorias || !ubicaciones || !emprendimientos || !productos;

  const value = useMemo(() => {
    if (loading) return { categorias: [], ubicaciones: [], emprendimientos: [], productos: [], cantones: [], etiquetas: [] };
    const ubis = Object.fromEntries(ubicaciones.map((u) => [u.id, u]));
    const cats = Object.fromEntries(categorias.map((c) => [c.id, c]));
    const emps = emprendimientos.map((e) => ({ ...e, ...pick(ubis[e.id_ubicacion]) }));
    const empsPorId = Object.fromEntries(emps.map((e) => [e.id, e]));
    const prods = productos
      .filter((p) => empsPorId[p.id_emprendimiento])
      .map((p) => ({
        ...p,
        canton: empsPorId[p.id_emprendimiento].canton,
        distrito: empsPorId[p.id_emprendimiento].distrito,
        categoria_nombre: cats[p.id_categoria]?.nombre || "",
      }));
    return {
      categorias,
      ubicaciones,
      emprendimientos: emps,
      productos: prods,
      cantones: [...new Set(ubicaciones.map((u) => u.canton))].sort(),
      etiquetas: [...new Set(prods.flatMap((p) => p.etiquetas || []))].sort(),
    };
  }, [loading, categorias, ubicaciones, emprendimientos, productos]);

  return { ...value, loading, error };
}

const pick = (u) => (u ? { provincia: u.provincia, canton: u.canton, distrito: u.distrito } : { provincia: "", canton: "", distrito: "" });
