import { Link, useSearchParams } from 'react-router';
import { ClipboardList, Plus } from 'lucide-react';
import Encabezado from '../components/ui/Encabezado.jsx';
import ListaObjetos from '../components/objetos/ListaObjetos.jsx';
import Paginacion from '../components/objetos/Paginacion.jsx';
import { EstadoVacio } from '../components/ui/Estados.jsx';
import { usePeticion } from '../hooks/usePeticion.js';
import { useAuth } from '../hooks/useAuth.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { api } from '../services/api.js';
import { TAMANO_PAGINA_DEFECTO } from '../config.js';
import { conCambios, leerPaginacion } from '../utils/paginacion.js';
import { L } from '../labels';

const MR = L.misReportes;

export default function MisReportes() {
  useTitulo(MR.titulo);
  const { usuario } = useAuth();
  const [params, setParams] = useSearchParams();
  const { page, limit } = leerPaginacion(params);
  const { datos, error, cargando, recargar } = usePeticion(() => api.objetos.mios({ page, limit }), `${usuario._id}|${page}|${limit}`);
  const actualizar = (cambios) => setParams(conCambios(params, cambios));

  return (
    <div className="contenedor py-8 sm:py-12">
      <Encabezado titulo={MR.titulo} subtitulo={MR.subtitulo}>
        <Link to="/objetos/nuevo" className="btn-dorado">
          <Plus className="size-4" aria-hidden />
          {L.objetos.nuevoReporte}
        </Link>
      </Encabezado>

      <ListaObjetos
        cargando={cargando}
        error={error}
        objetos={datos?.data}
        esqueletos={Math.min(limit, 6)}
        errorTitulo={MR.errorTitulo}
        onReintentar={recargar}
        vacio={
          <EstadoVacio Icono={ClipboardList} titulo={MR.vacioTitulo} texto={MR.vacioTexto}>
            <Link to="/objetos/nuevo" className="btn-primario">
              {L.objetos.nuevoReporte}
            </Link>
          </EstadoVacio>
        }
      />

      {datos && (
        <Paginacion
          page={datos.page}
          pages={datos.pages}
          total={datos.total}
          limit={limit}
          onPagina={(p) => actualizar({ page: p > 1 ? p : '' })}
          onLimite={(l) => actualizar({ limit: l === TAMANO_PAGINA_DEFECTO ? '' : l, page: '' })}
        />
      )}
    </div>
  );
}
