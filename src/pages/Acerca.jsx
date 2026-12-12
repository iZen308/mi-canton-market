import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { MODO } from '../lib/config.js';

const CUENTAS = [
  ['Comprador', 'comprador@demo.cr', 'Tiene pedidos entregados y uno pendiente; puede reseñar el tamal asado.'],
  ['Emprendedora (Dulce Barva)', 'emprendedor@demo.cr', 'Recibe pedidos, gestiona productos y ve sus ventas.'],
  ['Administradora', 'admin@demo.cr', 'Aprueba el emprendimiento pendiente "TecnoFix Desampa" y modera.'],
];

export default function Acerca() {
  const navigate = useNavigate();
  return (
    <div className="contenedor max-w-3xl py-10">
      <h1 className="text-3xl font-bold">Acerca de Mi Cantón Market</h1>
      <p className="mt-3 text-cafe-700">
        Mi Cantón Market es una aplicación web de tipo marketplace que reúne la oferta de los emprendedores de un cantón y la acerca a los
        compradores de la zona. Fue desarrollada con React y Firebase como proyecto del curso 16-0587 Desarrollo de Aplicaciones y Servicios
        Web de ULACIT.
      </p>
      <p className="mt-3 text-sm text-cafe-600">
        Modo actual: <b>{MODO === 'demo' ? 'demo (datos en este navegador)' : 'Firebase (datos en la nube)'}</b>
      </p>

      {MODO === 'demo' && (
        <section className="tarjeta mt-8 p-6">
          <h2 className="text-xl font-bold">Cuentas de prueba</h2>
          <p className="mt-1 text-sm text-cafe-600">Todas usan la contraseña <b>demo1234</b>.</p>
          <ul className="mt-4 divide-y divide-cafe-100">
            {CUENTAS.map(([rol, correo, nota]) => (
              <li key={correo} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold">{rol}</p>
                  <p className="text-sm text-cafe-600">{correo} · {nota}</p>
                </div>
                <button
                  className="btn-secundario btn-sm"
                  onClick={async () => {
                    await api.logout();
                    await api.login(correo, 'demo1234');
                    navigate('/');
                  }}
                >
                  Entrar como {rol.split(' ')[0].toLowerCase()}
                </button>
              </li>
            ))}
          </ul>
          <button
            className="btn-peligro btn-sm mt-4"
            onClick={() => {
              if (window.confirm('¿Restablecer los datos de ejemplo? Se perderán los cambios hechos en este navegador.')) {
                api.resetDemo();
                navigate('/');
              }
            }}
          >
            Restablecer datos de ejemplo
          </button>
        </section>
      )}
    </div>
  );
}
