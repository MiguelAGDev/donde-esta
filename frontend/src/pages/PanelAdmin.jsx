import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { Archive, CircleCheckBig, PartyPopper } from 'lucide-react';
import Encabezado from '../components/ui/Encabezado.jsx';
import Modal from '../components/ui/Modal.jsx';
import Paginacion from '../components/objetos/Paginacion.jsx';
import ImagenObjeto from '../components/objetos/ImagenObjeto.jsx';
import { BadgeTipo } from '../components/ui/Badge.jsx';
import { Cargando, EstadoError, EstadoVacio } from '../components/ui/Estados.jsx';
import { usePeticion } from '../hooks/usePeticion.js';
import { useToast } from '../hooks/useToast.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { api } from '../services/api.js';
import { TAMANO_PAGINA_DEFECTO } from '../config.js';
import { conCambios, leerPaginacion } from '../utils/paginacion.js';
import { formatearFecha } from '../utils/fechas.js';
import { mensajeError } from '../utils/errores.js';
import { L, fmt } from '../labels';

const AD = L.admin;
const COL = AD.columnas;

function Reclamante({ objeto }) {
  const r = objeto.reclamadoPor;
  if (!r) return L.comun.sinDato;
  return (
    <span>
      <span className="font-medium text-azul-950 dark:text-white">{r.nombre}</span>
      <span className="block text-xs text-slate-500 dark:text-slate-400">{r.numeroControl}</span>
      {r.correo && (
        <a href={`mailto:${r.correo}`} className="block text-xs wrap-anywhere text-azul-700 hover:underline dark:text-dorado-300">
          {r.correo}
        </a>
      )}
      {objeto.telefonoReclamo && (
        <a href={`tel:${objeto.telefonoReclamo}`} className="block text-xs text-azul-700 hover:underline dark:text-dorado-300">
          {objeto.telefonoReclamo}
        </a>
      )}
    </span>
  );
}

function BotonCerrar({ onClick }) {
  return (
    <button type="button" className="btn-primario px-3 py-1.5 text-sm" onClick={onClick}>
      <CircleCheckBig className="size-4" aria-hidden />
      {L.acciones.cerrarCaso}
    </button>
  );
}

export default function PanelAdmin() {
  useTitulo(AD.titulo);
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const { page, limit } = leerPaginacion(params);
  const { datos, error, cargando, recargar } = usePeticion(
    () => api.objetos.listar({ estatus: 'reclamado', page, limit }),
    `${page}|${limit}`
  );
  const [porCerrar, setPorCerrar] = useState(null); // se conserva al cerrar el modal para su animación de salida
  const [modalAbierto, setModalAbierto] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const actualizar = (cambios) => setParams(conCambios(params, cambios));

  const pedirCierre = (objeto) => {
    setPorCerrar(objeto);
    setModalAbierto(true);
  };

  const cerrar = async () => {
    setCerrando(true);
    try {
      await api.objetos.cerrar(porCerrar._id);
      toast.exito(L.toasts.casoCerrado);
      // Si era el último de la página, regresa una página.
      if (datos.data.length === 1 && page > 1) actualizar({ page: page - 1 > 1 ? page - 1 : '' });
      else recargar();
    } catch (e) {
      toast.error(mensajeError(e));
      recargar();
    } finally {
      setCerrando(false);
      setModalAbierto(false);
    }
  };

  let contenido;
  if (cargando) contenido = <Cargando texto={AD.cargando} />;
  else if (error) contenido = <EstadoError titulo={AD.errorTitulo} texto={mensajeError(error)} onReintentar={recargar} />;
  else if (!datos.data.length) contenido = <EstadoVacio Icono={PartyPopper} titulo={AD.vacioTitulo} texto={AD.vacioTexto} />;
  else
    contenido = (
      <>
        {/* Escritorio: tabla */}
        <div className="tarjeta hidden overflow-hidden md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-azul-50 text-xs tracking-wide text-azul-900 uppercase dark:border-azul-800 dark:bg-azul-950 dark:text-dorado-200">
              <tr>
                <th scope="col" className="px-4 py-3">{COL.objeto}</th>
                <th scope="col" className="px-4 py-3">{COL.tipo}</th>
                <th scope="col" className="px-4 py-3">{COL.reclamadoPor}</th>
                <th scope="col" className="px-4 py-3">{COL.fechaReclamo}</th>
                <th scope="col" className="px-4 py-3 text-right">{COL.acciones}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-azul-800">
              <AnimatePresence initial={false}>
                {datos.data.map((objeto, i) => (
                  <motion.tr
                    key={objeto._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0, transition: { delay: i * 0.04 } }}
                    exit={{ opacity: 0 }}
                    className="hover:bg-azul-50/60 dark:hover:bg-azul-800/40"
                  >
                    <td className="px-4 py-3">
                      <Link to={`/objetos/${objeto._id}`} className="flex items-center gap-3 font-semibold text-azul-900 hover:text-azul-600 dark:text-white dark:hover:text-dorado-300">
                        <ImagenObjeto objeto={objeto} className="size-11 shrink-0 rounded-lg" />
                        {objeto.nombre}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <BadgeTipo tipo={objeto.tipo} />
                    </td>
                    <td className="px-4 py-3">
                      <Reclamante objeto={objeto} />
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{formatearFecha(objeto.fechaReclamo)}</td>
                    <td className="px-4 py-3 text-right">
                      <BotonCerrar onClick={() => pedirCierre(objeto)} />
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Móvil: tarjetas */}
        <ul className="space-y-3 md:hidden">
          {datos.data.map((objeto) => (
            <li key={objeto._id} className="tarjeta p-4">
              <Link to={`/objetos/${objeto._id}`} className="flex items-center gap-3">
                <ImagenObjeto objeto={objeto} className="size-14 shrink-0 rounded-xl" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-azul-950 dark:text-white">{objeto.nombre}</span>
                  <BadgeTipo tipo={objeto.tipo} />
                </span>
              </Link>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">{COL.reclamadoPor}</dt>
                  <dd>
                    <Reclamante objeto={objeto} />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">{COL.fechaReclamo}</dt>
                  <dd className="text-slate-700 dark:text-slate-200">{formatearFecha(objeto.fechaReclamo)}</dd>
                </div>
              </dl>
              <div className="mt-3 flex justify-end">
                <BotonCerrar onClick={() => pedirCierre(objeto)} />
              </div>
            </li>
          ))}
        </ul>

        <Paginacion
          page={datos.page}
          pages={datos.pages}
          total={datos.total}
          limit={limit}
          onPagina={(p) => actualizar({ page: p > 1 ? p : '' })}
          onLimite={(l) => actualizar({ limit: l === TAMANO_PAGINA_DEFECTO ? '' : l, page: '' })}
        />
      </>
    );

  return (
    <div className="contenedor py-8 sm:py-12">
      <Encabezado titulo={AD.titulo} subtitulo={AD.subtitulo}>
        {datos && (
          <span className="inline-flex items-center rounded-full bg-dorado-100 px-3 text-sm font-bold text-dorado-800 dark:bg-dorado-500/20 dark:text-dorado-200">
            {datos.total === 1 ? AD.pendienteUno : fmt(AD.pendientes, { total: datos.total })}
          </span>
        )}
        <Link to="/objetos?estatus=cerrado" className="btn-secundario">
          <Archive className="size-4" aria-hidden />
          {AD.verCerrados}
        </Link>
      </Encabezado>

      {contenido}

      <Modal
        abierto={modalAbierto}
        titulo={L.modales.cerrarTitulo}
        texto={fmt(L.modales.cerrarTexto, { nombre: porCerrar?.nombre ?? '' })}
        textoConfirmar={cerrando ? L.acciones.cerrando : L.modales.cerrarConfirmar}
        cargando={cerrando}
        onConfirmar={cerrar}
        onCancelar={() => setModalAbierto(false)}
      />
    </div>
  );
}
