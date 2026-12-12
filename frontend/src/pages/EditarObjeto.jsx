import { Link, useNavigate, useParams } from 'react-router';
import { FileQuestion } from 'lucide-react';
import Encabezado from '../components/ui/Encabezado.jsx';
import ObjetoForm from '../components/objetos/ObjetoForm.jsx';
import { Cargando, EstadoError, EstadoVacio } from '../components/ui/Estados.jsx';
import { usePeticion } from '../hooks/usePeticion.js';
import { useToast } from '../hooks/useToast.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { api } from '../services/api.js';
import { aInput } from '../utils/fechas.js';
import { mensajeError } from '../utils/errores.js';
import { L } from '../labels';

const F = L.formulario;

// Objeto de la API → valores del formulario.
function aFormulario(objeto) {
  return {
    tipo: objeto.tipo,
    nombre: objeto.nombre,
    descripcion: objeto.descripcion,
    categoria: objeto.categoria,
    lugar: objeto.lugar,
    fecha: aInput(objeto.fecha),
    imagenUrl: objeto.imagenUrl ?? '',
    telefonoContacto: objeto.telefonoContacto ?? '',
    estatus: objeto.estatus,
  };
}

export default function EditarObjeto() {
  useTitulo(F.tituloEditar);
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { datos: objeto, error, cargando, recargar } = usePeticion(() => api.objetos.obtener(id), id);

  const guardar = async (datos) => {
    await api.objetos.actualizar(id, datos);
    toast.exito(L.toasts.reporteActualizado);
    navigate(`/objetos/${id}`, { replace: true });
  };

  let contenido;
  if (cargando) contenido = <Cargando texto={L.detalle.cargando} />;
  else if (error?.status === 404 || error?.codigo === 'ID_INVALIDO')
    contenido = (
      <EstadoVacio Icono={FileQuestion} titulo={L.detalle.noExisteTitulo} texto={L.detalle.noExisteTexto}>
        <Link to="/objetos" className="btn-primario">
          {L.detalle.volverListado}
        </Link>
      </EstadoVacio>
    );
  else if (error) contenido = <EstadoError titulo={L.errores.generico} texto={mensajeError(error)} onReintentar={recargar} />;
  else
    contenido = (
      <ObjetoForm
        key={objeto._id}
        inicial={aFormulario(objeto)}
        conEstatus
        textoBoton={F.botonGuardar}
        onEnviar={guardar}
        onCancelar={() => navigate(-1)}
      />
    );

  return (
    <div className="contenedor max-w-3xl py-8 sm:py-12">
      <Encabezado titulo={F.tituloEditar} subtitulo={F.subtituloEditar} />
      {contenido}
    </div>
  );
}
