import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import { confirmDelete, showError, showSuccess } from "../../../lib/alert";
import { normalizarTexto } from "../../../lib/format";
import { productRepository } from "../repository/productRepository";
import { ProductForm } from "./ProductForm";
import { ProductTable } from "./ProductTable";

// CRUD de productos del vendedor (RF 2a), con la misma estructura del ProductPage del lab-05.
export const ProductManager = ({ business, categorias }) => {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.uid) return undefined;
    return productRepository.subscribe(
      user.uid,
      (items) => {
        setProducts(items);
        setError("");
      },
      (cause) => {
        console.error(cause);
        setError(
          cause.code === "failed-precondition"
            ? "Falta crear el índice de Firestore. Abra el enlace mostrado en la consola del navegador o publique firestore.indexes.json."
            : "No fue posible leer los productos.",
        );
      },
    );
  }, [user?.uid]);

  const filteredProducts = useMemo(() => {
    const term = normalizarTexto(search.trim());
    if (!term) return products;
    return products.filter((product) =>
      [product.nombre, product.sku, product.descripcion, ...(product.etiquetas || [])].some((value) => normalizarTexto(value).includes(term)),
    );
  }, [products, search]);

  const save = async (product) => {
    try {
      if (selected) {
        await productRepository.update(selected.id, product);
        setSelected(null);
        await showSuccess("Producto actualizado");
      } else {
        await productRepository.create(user.uid, business, product);
        await showSuccess("Producto creado: queda pendiente de aprobación.");
      }
      return true;
    } catch (cause) {
      showError(cause);
      return false;
    }
  };

  async function remove(product) {
    const result = await confirmDelete(product.nombre);
    if (!result.isConfirmed) return;
    try {
      await productRepository.remove(product.id);
      if (selected?.id === product.id) setSelected(null);
      await showSuccess("Producto eliminado");
    } catch (cause) {
      showError(cause);
    }
  }

  async function toggle(product) {
    try {
      await productRepository.setActivo(product.id, !product.activo);
    } catch (cause) {
      showError(cause);
    }
  }

  function edit(product) {
    setSelected(product);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="card border-0 shadow mb-4">
        <div className="card-header text-bg-primary py-3">
          <h2 className="h5 mb-0">{selected ? `Editar: ${selected.nombre}` : "Nuevo producto"}</h2>
        </div>
        <div className="card-body">
          <ProductForm key={selected?.id || "nuevo"} productToEdit={selected} categorias={categorias} onSave={save} onCancel={() => setSelected(null)} />
        </div>
      </div>
      <div className="card border-0 shadow">
        <div className="card-header text-bg-primary py-3 d-flex flex-column flex-sm-row gap-3 justify-content-between align-items-sm-center">
          <h2 className="h5 mb-0">
            Mis productos <span className="badge rounded-pill text-bg-light ms-1">{products.length}</span>
          </h2>
          <input type="search" className="form-control product-search" placeholder="Buscar por nombre, SKU o etiqueta…" aria-label="Buscar productos" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <ProductTable products={filteredProducts} onEdit={edit} onDelete={remove} onToggle={toggle} />
      </div>
    </>
  );
};
