import { useNavigate } from 'react-router';
import Encabezado from '../components/ui/Encabezado.jsx';
import ObjetoForm from '../components/objetos/ObjetoForm.jsx';
import { useToast } from '../hooks/useToast.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { api } from '../services/api.js';
import { L } from '../labels';

export default function NuevoObjeto() {
  useTitulo(L.formulario.tituloAlta);
  const navigate = useNavigate();
  const toast = useToast();

  const crear = async (datos) => {
    const objeto = await api.objetos.crear(datos);
    toast.exito(L.toasts.reporteCreado);
    navigate(`/objetos/${objeto._id}`, { replace: true });
  };

  return (
    <div className="contenedor max-w-3xl py-8 sm:py-12">
      <Encabezado titulo={L.formulario.tituloAlta} subtitulo={L.formulario.subtituloAlta} />
      <ObjetoForm textoBoton={L.formulario.botonCrear} onEnviar={crear} onCancelar={() => navigate(-1)} />
    </div>
  );
}
