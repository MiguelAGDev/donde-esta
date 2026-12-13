import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  CalendarDays,
  CircleCheckBig,
  Clock,
  FileQuestion,
  HandHeart,
  IdCard,
  LoaderCircle,
  Lock,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  Tag,
  Trash2,
  UserRound,
} from 'lucide-react';
import ImagenObjeto from '../components/objetos/ImagenObjeto.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Entrada } from '../components/ui/Campo.jsx';
import { BadgeEstatus, BadgeTipo } from '../components/ui/Badge.jsx';
import { Cargando, EstadoError, EstadoVacio } from '../components/ui/Estados.jsx';
import { usePeticion } from '../hooks/usePeticion.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { api } from '../services/api.js';
import { erroresDeCampos, mensajeError } from '../utils/errores.js';
import { REGEX } from '../utils/validaciones.js';
import { formatearFecha } from '../utils/fechas.js';
import { ICONO_LUGAR } from '../utils/iconos.js';
import { L, etiqueta, fmt } from '../labels';

const D = L.detalle;
const A = L.acciones;
const M = L.modales;

const idDe = (ref) => (ref && typeof ref === 'object' ? ref._id : ref);

function Dato({ Icono, titulo, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-azul-50 text-azul-700 dark:bg-azul-800 dark:text-dorado-300">
        <Icono className="size-4" aria-hidden />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">{titulo}</dt>
        <dd className="font-medium wrap-anywhere text-azul-950 dark:text-white">{children}</dd>
      </div>
    </div>
  );
}

function TarjetaContacto({ objeto, autenticado }) {
  const location = useLocation();

  if (!autenticado) {
    return (
      <section className="tarjeta p-5">
        <h2 className="flex items-center gap-2 font-bold text-azul-950 dark:text-white">
          <Lock className="size-4 text-dorado-600" aria-hidden />
          {D.contactoTitulo}
        </h2>
        <div className="relative mt-3 space-y-2" aria-hidden>
          <div className="h-4 w-4/5 rounded bg-slate-200 blur-[2px] dark:bg-azul-800" />
          <div className="h-4 w-1/2 rounded bg-slate-200 blur-[2px] dark:bg-azul-800" />
        </div>
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">{D.contactoBloqueado}</p>
        <Link to="/login" state={{ desde: location }} className="btn-primario mt-3 w-full">
          {D.contactoBloqueadoCta}
        </Link>
      </section>
    );
  }

  const { contacto } = objeto;
  return (
    <section className="tarjeta p-5">
      <h2 className="font-bold text-azul-950 dark:text-white">{D.contactoTitulo}</h2>
      <dl className="mt-4 space-y-4">
        {objeto.reportadoPor?.nombre && (
          <Dato Icono={UserRound} titulo={D.reportadoPor}>
            {objeto.reportadoPor.nombre}
          </Dato>
        )}
        <Dato Icono={Mail} titulo={D.contactoCorreo}>
          {contacto?.correo ? (
            <a href={`mailto:${contacto.correo}`} className="text-azul-700 underline-offset-2 hover:underline dark:text-dorado-300">
              {contacto.correo}
            </a>
          ) : (
            L.comun.sinDato
          )}
        </Dato>
        {contacto?.telefono && (
          <Dato Icono={Phone} titulo={D.contactoTelefono}>
            <a href={`tel:${contacto.telefono}`} className="text-azul-700 underline-offset-2 hover:underline dark:text-dorado-300">
              {contacto.telefono}
            </a>
          </Dato>
        )}
      </dl>
    </section>
  );
}

// Datos de quien reclamó: la API solo los manda al admin, a quien reportó y al propio reclamante.
function TarjetaReclamo({ objeto, esReclamante }) {
  const r = objeto.contactoReclamo;
  if (!r) return null;
  return (
    <section className="tarjeta border-dorado-300 p-5 dark:border-dorado-600/50">
      <h2 className="flex items-center gap-2 font-bold text-azul-950 dark:text-white">
        <HandHeart className="size-4 text-dorado-600" aria-hidden />
        {objeto.tipo === 'encontrado' ? D.reclamoTituloEncontrado : D.reclamoTituloPerdido}
      </h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{esReclamante ? D.reclamoAyudaPropio : D.reclamoAyudaReportante}</p>
      <dl className="mt-4 space-y-4">
        <Dato Icono={UserRound} titulo={D.reclamoNombre}>
          {r.nombre ?? L.comun.sinDato}
        </Dato>
        {r.numeroControl && (
          <Dato Icono={IdCard} titulo={D.reclamoNumeroControl}>
            {r.numeroControl}
          </Dato>
        )}
        <Dato Icono={Mail} titulo={D.contactoCorreo}>
          {r.correo ? (
            <a href={`mailto:${r.correo}`} className="text-azul-700 underline-offset-2 hover:underline dark:text-dorado-300">
              {r.correo}
            </a>
          ) : (
            L.comun.sinDato
          )}
        </Dato>
        <Dato Icono={Phone} titulo={D.contactoTelefono}>
          {r.telefono ? (
            <a href={`tel:${r.telefono}`} className="text-azul-700 underline-offset-2 hover:underline dark:text-dorado-300">
              {r.telefono}
            </a>
          ) : (
            D.reclamoSinTelefono
          )}
        </Dato>
      </dl>
    </section>
  );
}

function Historial({ objeto }) {
  const eventos = [
    { Icono: Clock, texto: fmt(D.publicado, { fecha: formatearFecha(objeto.createdAt) }) },
    objeto.fechaReclamo && {
      Icono: HandHeart,
      texto: fmt(D.reclamadoPor, { nombre: objeto.reclamadoPor?.nombre ?? L.comun.sinDato, fecha: formatearFecha(objeto.fechaReclamo) }),
    },
    objeto.fechaCierre && {
      Icono: CircleCheckBig,
      texto: fmt(D.cerradoPor, { nombre: objeto.cerradoPor?.nombre ?? L.comun.sinDato, fecha: formatearFecha(objeto.fechaCierre) }),
    },
  ].filter(Boolean);

  return (
    <section className="tarjeta p-5">
      <h2 className="font-bold text-azul-950 dark:text-white">{D.historial}</h2>
      <ol className="mt-4 space-y-4 border-l-2 border-dorado-300 pl-5 dark:border-dorado-600/60">
        {eventos.map(({ Icono, texto }) => (
          <li key={texto} className="relative text-sm text-slate-700 dark:text-slate-200">
            <span className="absolute top-0 -left-[1.95rem] flex size-6 items-center justify-center rounded-full bg-dorado-500 text-azul-950 ring-4 ring-white dark:ring-azul-900">
              <Icono className="size-3.5" aria-hidden />
            </span>
            {texto}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function Detalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { usuario, autenticado, esAdmin } = useAuth();
  const { datos: objeto, error, cargando, recargar, setDatos } = usePeticion(() => api.objetos.obtener(id), `${id}|${usuario?._id ?? ''}`);
  const [accion, setAccion] = useState(null); // 'reclamar' | 'cerrar' | 'eliminar'
  const [modal, setModal] = useState(null); // 'reclamar' | 'cerrar' | 'eliminar'
  const [telefono, setTelefono] = useState('');
  const [errorTelefono, setErrorTelefono] = useState('');

  useTitulo(objeto?.nombre ?? (error ? D.noExisteTitulo : D.cargando));

  if (cargando) return <Cargando texto={D.cargando} />;

  if (error) {
    const noExiste = error.status === 404 || error.codigo === 'ID_INVALIDO';
    return (
      <div className="contenedor py-12">
        {noExiste ? (
          <EstadoVacio Icono={FileQuestion} titulo={D.noExisteTitulo} texto={D.noExisteTexto}>
            <Link to="/objetos" className="btn-primario">
              {D.volverListado}
            </Link>
          </EstadoVacio>
        ) : (
          <EstadoError titulo={L.errores.generico} texto={mensajeError(error)} onReintentar={recargar} />
        )}
      </div>
    );
  }

  const esPropio = autenticado && idDe(objeto.reportadoPor) === usuario._id;
  const puedeReclamar = autenticado && !esAdmin && !esPropio && objeto.estatus === 'activo';
  const esReclamante = autenticado && idDe(objeto.reclamadoPor) === usuario._id;
  const IconoLugar = ICONO_LUGAR[objeto.lugar] ?? ICONO_LUGAR.otro;

  // La respuesta de reclamar/cerrar no trae "contacto": se conserva el que ya teníamos.
  const ejecutar = async (tipo, peticion, alTerminar) => {
    setAccion(tipo);
    try {
      const resultado = await peticion();
      alTerminar(resultado);
    } catch (e) {
      toast.error(mensajeError(e));
      if (e.codigo === 'NO_RECLAMABLE' || e.codigo === 'NO_CERRABLE') recargar();
    } finally {
      setAccion(null);
      setModal(null);
    }
  };

  const abrirReclamo = () => {
    setTelefono('');
    setErrorTelefono('');
    setModal('reclamar');
  };

  // Reclamar con teléfono opcional. Si el teléfono es inválido, la ventana sigue abierta con el error.
  const reclamar = async () => {
    const tel = telefono.trim();
    if (tel && !REGEX.telefono.test(tel)) {
      setErrorTelefono(L.validacion.telefonoInvalido);
      return;
    }
    setAccion('reclamar');
    try {
      const nuevo = await api.objetos.reclamar(id, tel ? { telefono: tel } : {});
      setDatos((actual) => ({ ...nuevo, contacto: actual.contacto }));
      setModal(null);
      toast.exito(objeto.tipo === 'encontrado' ? L.toasts.reclamadoMio : L.toasts.reclamadoTengo);
    } catch (e) {
      const campos = erroresDeCampos(e);
      if (campos.telefono) {
        setErrorTelefono(campos.telefono);
      } else {
        setModal(null);
        toast.error(mensajeError(e));
        if (e.codigo === 'NO_RECLAMABLE') recargar();
      }
    } finally {
      setAccion(null);
    }
  };

  const cerrar = () =>
    ejecutar('cerrar', () => api.objetos.cerrar(id), (nuevo) => {
      setDatos((actual) => ({ ...nuevo, contacto: actual.contacto }));
      toast.exito(L.toasts.casoCerrado);
    });

  const eliminar = () =>
    ejecutar('eliminar', () => api.objetos.eliminar(id), () => {
      toast.exito(L.toasts.reporteEliminado);
      navigate('/objetos', { replace: true });
    });

  return (
    <div className="contenedor py-8 sm:py-12">
      <button type="button" onClick={() => navigate(-1)} className="btn-fantasma mb-4 -ml-2">
        <ArrowLeft className="size-4" aria-hidden />
        {L.comun.volver}
      </button>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="tarjeta overflow-hidden">
          <ImagenObjeto objeto={objeto} grande className="aspect-[16/9] w-full" />
          <div className="p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <BadgeTipo tipo={objeto.tipo} />
              <BadgeEstatus estatus={objeto.estatus} />
              {esPropio && (
                <span className="inline-flex items-center gap-1 rounded-full bg-azul-900 px-2.5 py-0.5 text-xs font-semibold text-dorado-300">
                  <UserRound className="size-3" aria-hidden />
                  {D.esTuReporte}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-azul-950 sm:text-3xl dark:text-white">{objeto.nombre}</h1>

            <h2 className="mt-6 text-sm font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">{D.descripcion}</h2>
            <p className="mt-1 whitespace-pre-line text-slate-700 dark:text-slate-200">{objeto.descripcion}</p>

            <dl className="mt-6 grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-azul-800">
              <Dato Icono={Tag} titulo={D.categoria}>
                {etiqueta('categoria', objeto.categoria)}
              </Dato>
              <Dato Icono={IconoLugar} titulo={D.lugar}>
                {etiqueta('lugar', objeto.lugar)}
              </Dato>
              <Dato Icono={CalendarDays} titulo={D.fecha}>
                {formatearFecha(objeto.fecha)}
              </Dato>
              <Dato Icono={ShieldCheck} titulo={D.estatus}>
                {etiqueta('estatus', objeto.estatus)}
              </Dato>
            </dl>

            {puedeReclamar && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                className="btn-dorado mt-8 w-full py-3 text-base sm:w-auto"
                onClick={abrirReclamo}
                disabled={accion !== null}
              >
                {accion === 'reclamar' ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <HandHeart className="size-5" aria-hidden />}
                {accion === 'reclamar' ? A.reclamando : objeto.tipo === 'encontrado' ? A.esMio : A.loTengo}
              </motion.button>
            )}
          </div>
        </motion.article>

        <motion.aside initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="space-y-6">
          <TarjetaContacto objeto={objeto} autenticado={autenticado} />
          <TarjetaReclamo objeto={objeto} esReclamante={esReclamante} />
          {autenticado && <Historial objeto={objeto} />}

          {esAdmin && (
            <section className="tarjeta border-dorado-300 p-5 dark:border-dorado-600/50">
              <h2 className="flex items-center gap-2 font-bold text-azul-950 dark:text-white">
                <ShieldCheck className="size-4 text-dorado-600" aria-hidden />
                {D.accionesAdmin}
              </h2>
              <div className="mt-4 grid gap-2">
                <Link to={`/objetos/${id}/editar`} className="btn-secundario">
                  <Pencil className="size-4" aria-hidden />
                  {A.editar}
                </Link>
                {objeto.estatus !== 'cerrado' && (
                  <button type="button" className="btn-primario" onClick={() => setModal('cerrar')} disabled={accion !== null}>
                    <CircleCheckBig className="size-4" aria-hidden />
                    {A.cerrarCaso}
                  </button>
                )}
                <button type="button" className="btn-peligro" onClick={() => setModal('eliminar')} disabled={accion !== null}>
                  <Trash2 className="size-4" aria-hidden />
                  {A.eliminar}
                </button>
              </div>
            </section>
          )}
        </motion.aside>
      </div>

      <Modal
        abierto={modal === 'reclamar'}
        titulo={objeto.tipo === 'encontrado' ? M.reclamarTituloEncontrado : M.reclamarTituloPerdido}
        texto={M.reclamarTexto}
        textoConfirmar={accion === 'reclamar' ? A.reclamando : M.reclamarConfirmar}
        cargando={accion === 'reclamar'}
        onConfirmar={reclamar}
        onCancelar={() => setModal(null)}
      >
        <Entrada
          type="tel"
          inputMode="numeric"
          etiqueta={M.reclamarTelefono}
          placeholder={L.formulario.campos.telefonoContacto.placeholder}
          ayuda={M.reclamarTelefonoAyuda}
          opcional
          maxLength={10}
          value={telefono}
          error={errorTelefono}
          onChange={(e) => {
            setTelefono(e.target.value);
            setErrorTelefono('');
          }}
          onKeyDown={(e) => e.key === 'Enter' && reclamar()}
        />
      </Modal>

      <Modal
        abierto={modal === 'cerrar'}
        titulo={M.cerrarTitulo}
        texto={fmt(M.cerrarTexto, { nombre: objeto.nombre })}
        textoConfirmar={accion === 'cerrar' ? A.cerrando : M.cerrarConfirmar}
        cargando={accion === 'cerrar'}
        onConfirmar={cerrar}
        onCancelar={() => setModal(null)}
      />
      <Modal
        abierto={modal === 'eliminar'}
        peligro
        titulo={M.eliminarTitulo}
        texto={fmt(M.eliminarTexto, { nombre: objeto.nombre })}
        textoConfirmar={accion === 'eliminar' ? A.eliminando : M.eliminarConfirmar}
        cargando={accion === 'eliminar'}
        onConfirmar={eliminar}
        onCancelar={() => setModal(null)}
      />
    </div>
  );
}
