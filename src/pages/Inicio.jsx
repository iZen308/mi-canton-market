import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { Cargando, useDatos } from '../components/ui.jsx';
import { filtrarProductos } from '../services/logic.js';

export default function Inicio() {
  const navigate = useNavigate();
  const [texto, setTexto] = useState('');
  const { datos, cargando } = useDatos(async () => {
    const [productos, categorias, emprendimientos] = await Promise.all([
      api.listProductos(),
      api.listCategorias(),
      api.listEmprendimientos({ estado: 'aprobado' }),
    ]);
    return { productos, categorias, emprendimientos };
  });

  function buscar(e) {
    e.preventDefault();
    navigate(`/catalogo?texto=${encodeURIComponent(texto)}`);
  }

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-monte-700 via-monte-600 to-monte-800 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teja-500/30 blur-3xl" />
        <div className="contenedor relative grid gap-10 py-14 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div>
            <p className="mb-3 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
              Hecho en tu cantón
            </p>
            <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl">
              Lo mejor de los emprendedores de tu zona, en un solo lugar.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-monte-50/90">
              Compra repostería casera, café de altura, artesanía y servicios a quienes viven cerca de ti. Pide en línea y coordina la entrega directamente.
            </p>
            <form onSubmit={buscar} className="mt-8 flex max-w-xl gap-2" role="search">
              <label htmlFor="busqueda" className="sr-only">Buscar productos</label>
              <input
                id="busqueda"
                className="input flex-1 border-transparent py-3 text-base"
                placeholder="¿Qué estás buscando? Café, cajetas, jabones…"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
              />
              <button className="btn-acento px-6">Buscar</button>
            </form>
          </div>
          <div className="hidden grid-cols-2 gap-3 md:grid">
            {(datos?.productos || []).slice(0, 4).map((p) => (
              <Link key={p.id} to={`/producto/${p.id}`} className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 shadow-lg">
                <img src={p.imagen_url} alt={p.nombre} className="aspect-square w-full object-cover" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="contenedor">
        {cargando ? (
          <Cargando />
        ) : (
          <>
            <section className="py-10">
              <h2 className="mb-4 text-xl font-bold">Explora por categoría</h2>
              <div className="flex flex-wrap gap-2">
                {datos.categorias.map((c) => (
                  <Link key={c.id} to={`/catalogo?categoria=${c.id}`} className="rounded-full border border-cafe-200 bg-white px-4 py-2 text-sm font-medium text-cafe-700 hover:border-monte-500 hover:text-monte-700">
                    {c.nombre}
                  </Link>
                ))}
              </div>
            </section>

            <section className="pb-10">
              <div className="mb-4 flex items-end justify-between">
                <h2 className="text-xl font-bold">Recién publicados</h2>
                <Link to="/catalogo" className="text-sm font-semibold text-monte-700 hover:underline">Ver todo el catálogo</Link>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {filtrarProductos(datos.productos, { orden: 'recientes' }).slice(0, 8).map((p) => (
                  <ProductCard key={p.id} producto={p} />
                ))}
              </div>
            </section>

            <section className="pb-6">
              <h2 className="mb-4 text-xl font-bold">Emprendimientos de la comunidad</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {datos.emprendimientos.map((e) => (
                  <Link key={e.id} to={`/emprendimiento/${e.id}`} className="tarjeta flex items-center gap-4 p-4 hover:shadow-md">
                    <img src={e.logo_url || '/favicon.svg'} alt="" className="h-16 w-16 rounded-xl object-cover" />
                    <div>
                      <p className="font-semibold">{e.nombre}</p>
                      <p className="text-sm text-cafe-600">📍 {e.canton}, {e.distrito}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            <section className="my-10 grid gap-6 rounded-3xl bg-cafe-100 p-8 md:grid-cols-[2fr_1fr] md:items-center">
              <div>
                <h2 className="text-2xl font-bold">¿Tienes un emprendimiento?</h2>
                <p className="mt-2 text-cafe-700">
                  Publica tus productos, recibe pedidos ordenados y conoce tus ventas. Registrarte es gratis y el equipo de la plataforma aprueba tu negocio en poco tiempo.
                </p>
              </div>
              <Link to="/panel" className="btn-acento justify-self-start px-6 py-3 md:justify-self-end">Quiero vender</Link>
            </section>
          </>
        )}
      </div>
    </>
  );
}
