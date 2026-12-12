import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Protegida from './components/Protegida.jsx';
import Inicio from './pages/Inicio.jsx';
import Catalogo from './pages/Catalogo.jsx';
import DetalleProducto from './pages/DetalleProducto.jsx';
import Emprendimientos from './pages/Emprendimientos.jsx';
import PerfilEmprendimiento from './pages/PerfilEmprendimiento.jsx';
import { Ingresar, Registro, Recuperar } from './pages/Autenticacion.jsx';
import Carrito from './pages/Carrito.jsx';
import MisPedidos from './pages/MisPedidos.jsx';
import Perfil from './pages/Perfil.jsx';
import PanelEmprendedor from './pages/PanelEmprendedor.jsx';
import FormularioProducto from './pages/FormularioProducto.jsx';
import Administracion from './pages/Administracion.jsx';
import Acerca from './pages/Acerca.jsx';
import NoEncontrado from './pages/NoEncontrado.jsx';

function AlCambiarRuta() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <AlCambiarRuta />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
          <Route path="catalogo" element={<Catalogo />} />
          <Route path="producto/:id" element={<DetalleProducto />} />
          <Route path="emprendimientos" element={<Emprendimientos />} />
          <Route path="emprendimiento/:id" element={<PerfilEmprendimiento />} />
          <Route path="ingresar" element={<Ingresar />} />
          <Route path="registro" element={<Registro />} />
          <Route path="recuperar" element={<Recuperar />} />
          <Route path="carrito" element={<Carrito />} />
          <Route path="acerca" element={<Acerca />} />
          <Route path="mis-pedidos" element={<Protegida><MisPedidos /></Protegida>} />
          <Route path="perfil" element={<Protegida><Perfil /></Protegida>} />
          <Route path="panel" element={<Protegida><PanelEmprendedor /></Protegida>} />
          <Route
            path="panel/producto/:id"
            element={<Protegida roles={['emprendedor', 'administrador']}><FormularioProducto /></Protegida>}
          />
          <Route path="admin" element={<Protegida roles={['administrador']}><Administracion /></Protegida>} />
          <Route path="*" element={<NoEncontrado />} />
        </Route>
      </Routes>
    </>
  );
}
