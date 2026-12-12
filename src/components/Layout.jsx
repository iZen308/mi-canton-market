import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { api } from '../services/api.js';
import { MODO } from '../lib/config.js';

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="Mi Cantón Market, inicio">
      <img src="/favicon.svg" alt="" className="h-9 w-9" />
      <span className="leading-tight">
        <span className="block text-base font-bold text-cafe-800">Mi Cantón</span>
        <span className="-mt-0.5 block text-xs font-semibold uppercase tracking-widest text-monte-600">Market</span>
      </span>
    </Link>
  );
}

const claseEnlace = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-monte-50 text-monte-700' : 'text-cafe-700 hover:bg-cafe-100'}`;

export default function Layout() {
  const { usuario, esAdmin, esEmprendedor } = useAuth();
  const { unidades } = useCart();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);

  async function salir() {
    await api.logout();
    setMenu(false);
    navigate('/');
  }

  const enlaces = (
    <>
      <NavLink to="/catalogo" className={claseEnlace} onClick={() => setMenu(false)}>Catálogo</NavLink>
      <NavLink to="/emprendimientos" className={claseEnlace} onClick={() => setMenu(false)}>Emprendimientos</NavLink>
      {usuario && <NavLink to="/mis-pedidos" className={claseEnlace} onClick={() => setMenu(false)}>Mis pedidos</NavLink>}
      {usuario && (
        <NavLink to="/panel" className={claseEnlace} onClick={() => setMenu(false)}>
          {esEmprendedor ? 'Mi emprendimiento' : 'Vender'}
        </NavLink>
      )}
      {esAdmin && <NavLink to="/admin" className={claseEnlace} onClick={() => setMenu(false)}>Administración</NavLink>}
    </>
  );

  return (
    <div className="flex min-h-screen flex-col">
      {MODO === 'demo' && (
        <div className="bg-cafe-800 px-4 py-1.5 text-center text-xs text-cafe-100">
          Modo demo: los datos se guardan en este navegador. Cuentas de prueba con contraseña <b>demo1234</b>.{' '}
          <Link to="/acerca" className="underline">Ver cuentas</Link>
        </div>
      )}
      <header className="sticky top-0 z-30 border-b border-cafe-100 bg-white/90 backdrop-blur">
        <div className="contenedor flex h-16 items-center justify-between gap-4">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">{enlaces}</nav>
          <div className="flex items-center gap-2">
            <Link to="/carrito" className="btn-secundario relative px-3" aria-label={`Carrito, ${unidades} productos`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 4h2l2.2 10.5a2 2 0 0 0 2 1.5h7.6a2 2 0 0 0 2-1.6L20 8H6" /><circle cx="10" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /></svg>
              {unidades > 0 && (
                <span className="absolute -right-1.5 -top-1.5 rounded-full bg-teja-500 px-1.5 text-[11px] font-bold text-white">{unidades}</span>
              )}
            </Link>
            {usuario ? (
              <div className="hidden items-center gap-2 md:flex">
                <Link to="/perfil" className="text-sm font-medium text-cafe-700 hover:underline">{usuario.nombre}</Link>
                <button className="btn-secundario btn-sm" onClick={salir}>Salir</button>
              </div>
            ) : (
              <Link to="/ingresar" className="btn-primario hidden md:inline-flex">Ingresar</Link>
            )}
            <button className="btn-secundario px-3 md:hidden" aria-label="Abrir menú" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
          </div>
        </div>
        {menu && (
          <nav className="contenedor flex flex-col gap-1 pb-4 md:hidden" aria-label="Menú móvil">
            {enlaces}
            {usuario ? (
              <>
                <NavLink to="/perfil" className={claseEnlace} onClick={() => setMenu(false)}>Mi perfil</NavLink>
                <button className="btn-secundario mt-2" onClick={salir}>Cerrar sesión</button>
              </>
            ) : (
              <Link to="/ingresar" className="btn-primario mt-2" onClick={() => setMenu(false)}>Ingresar</Link>
            )}
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-cafe-100 bg-white">
        <div className="contenedor flex flex-col gap-2 py-8 text-sm text-cafe-600 sm:flex-row sm:items-center sm:justify-between">
          <p>Mi Cantón Market · Comercio local de los cantones de Costa Rica</p>
          <p>
            Proyecto académico ULACIT · 16-0587 · <Link to="/acerca" className="underline">Acerca de</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
