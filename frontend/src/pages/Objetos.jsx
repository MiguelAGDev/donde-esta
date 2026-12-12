import { Link, useSearchParams } from 'react-router';
import { Plus, SearchX } from 'lucide-react';
import Encabezado from '../components/ui/Encabezado.jsx';
import Filtros from '../components/objetos/Filtros.jsx';
import ListaObjetos from '../components/objetos/ListaObjetos.jsx';
import Paginacion from '../components/objetos/Paginacion.jsx';
import { EstadoVacio } from '../components/ui/Estados.jsx';
import { usePeticion } from '../hooks/usePeticion.js';
import { useAuth } from '../hooks/useAuth.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { api } from '../services/api.js';
import { BUSQUEDA_MAXIMA, TAMANO_PAGINA_DEFECTO } from '../config.js';
import { conCambios, leerPaginacion } from '../utils/paginacion.js';
import { L, fmt } from '../labels';

const O = L.objetos;
const FILTROS = ['tipo', 'estatus', 'categoria'];

// Lee un filtro de la URL solo si es un valor del catálogo.
function filtroValido(params, campo) {
  const valor = params.get(campo) ?? '';
  return valor in L.catalogos[campo] ? valor : '';
}

export default function Objetos() {
  useTitulo(L.nav.objetos);
  const { autenticado, usuario } = useAuth();
  const [params, setParams] = useSearchParams();

  const filtros = Object.fromEntries(FILTROS.map((campo) => [campo, filtroValido(params, campo)]));
  const q = (params.get('q') ?? '').trim().slice(0, BUSQUEDA_MAXIMA);
  const { page, limit } = leerPaginacion(params);
  const consulta = { q, ...filtros, page, limit };

  const { datos, error, cargando, recargar } = usePeticion(
    () => api.objetos.listar(consulta),
    `${JSON.stringify(consulta)}|${usuario?._id ?? ''}`
  );

  const actualizar = (cambios) => setParams(conCambios(params, cambios));

  const hayFiltros = Boolean(q) || FILTROS.some((campo) => filtros[campo]);
  const limpiarTodo = () => actualizar({ q: '', tipo: '', estatus: '', categoria: '', page: '' });
  const total = datos?.total ?? 0;

  return (
    <div className="contenedor py-8 sm:py-12">
      <Encabezado titulo={O.titulo} subtitulo={O.subtitulo}>
        <Link to={autenticado ? '/objetos/nuevo' : '/login'} state={autenticado ? undefined : { desde: { pathname: '/objetos/nuevo' } }} className="btn-dorado">
          <Plus className="size-4" aria-hidden />
          {O.nuevoReporte}
        </Link>
      </Encabezado>

      <Filtros
        valores={{ ...filtros, q }}
        onCambiar={(campo, valor) => actualizar({ [campo]: valor, page: '' })}
        onLimpiar={limpiarTodo}
      />

      <p className="mt-6 mb-4 text-sm font-medium text-slate-600 dark:text-slate-300" aria-live="polite">
        {cargando ? O.cargando : datos && (total === 1 ? O.resultadoUno : fmt(O.resultados, { total }))}
      </p>

      <ListaObjetos
        cargando={cargando}
        error={error}
        objetos={datos?.data}
        esqueletos={Math.min(limit, 6)}
        errorTitulo={O.errorTitulo}
        onReintentar={recargar}
        vacio={
          <EstadoVacio
            Icono={SearchX}
            titulo={q ? fmt(O.vacioBusqueda, { q }) : hayFiltros ? O.vacioTitulo : O.vacioSinReportes}
            texto={hayFiltros ? O.vacioTexto : undefined}
          >
            {hayFiltros && (
              <button type="button" className="btn-secundario" onClick={limpiarTodo}>
                {L.filtros.limpiar}
              </button>
            )}
            {autenticado && (
              <Link to="/objetos/nuevo" className="btn-primario">
                {O.nuevoReporte}
              </Link>
            )}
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
