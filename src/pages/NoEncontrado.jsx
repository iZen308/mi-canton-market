import { Link } from 'react-router-dom';
import { Vacio } from '../components/ui.jsx';

export default function NoEncontrado() {
  return (
    <div className="contenedor py-12">
      <Vacio titulo="Página no encontrada" texto="La dirección que buscó no existe o cambió.">
        <Link to="/" className="btn-primario">Ir al inicio</Link>
      </Vacio>
    </div>
  );
}
