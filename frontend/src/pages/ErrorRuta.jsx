import { useRouteError } from 'react-router';
import { EstadoError } from '../components/ui/Estados.jsx';
import { L } from '../labels';

// Si una página lanza un error inesperado, se muestra esto en lugar de una pantalla en blanco.
export default function ErrorRuta() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);
  return (
    <div className="contenedor py-12">
      <EstadoError titulo={L.errores.generico} onReintentar={() => window.location.reload()} />
    </div>
  );
}
