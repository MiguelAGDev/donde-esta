import { Link } from 'react-router';
import { motion } from 'motion/react';
import { CalendarDays, HandHeart } from 'lucide-react';
import ImagenObjeto from './ImagenObjeto.jsx';
import { BadgeEstatus, BadgeTipo } from '../ui/Badge.jsx';
import { ICONO_LUGAR } from '../../utils/iconos.js';
import { formatearFecha } from '../../utils/fechas.js';
import { L, etiqueta, fmt } from '../../labels';

const animacionTarjeta = {
  oculto: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 24 } },
};

export default function ObjetoCard({ objeto }) {
  const IconoLugar = ICONO_LUGAR[objeto.lugar] ?? ICONO_LUGAR.otro;
  const textoFecha = objeto.tipo === 'perdido' ? L.tarjeta.fechaPerdido : L.tarjeta.fechaEncontrado;

  return (
    <motion.article variants={animacionTarjeta} whileHover={{ y: -4 }} className="h-full">
      <Link
        to={`/objetos/${objeto._id}`}
        className="tarjeta group flex h-full flex-col overflow-hidden transition-shadow duration-300 hover:border-dorado-400 hover:shadow-xl dark:hover:border-dorado-500"
      >
        <div className="relative">
          <ImagenObjeto objeto={objeto} className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute top-3 left-3 flex gap-1.5">
            <BadgeTipo tipo={objeto.tipo} solido />
            {objeto.estatus !== 'activo' && <BadgeEstatus estatus={objeto.estatus} solido />}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <p className="text-xs font-semibold tracking-wide text-dorado-700 uppercase dark:text-dorado-400">
            {etiqueta('categoria', objeto.categoria)}
          </p>
          <h3 className="line-clamp-2 text-base font-bold text-azul-950 group-hover:text-azul-700 dark:text-white dark:group-hover:text-dorado-200">
            {objeto.nombre}
          </h3>
          <div className="mt-auto space-y-1.5 pt-2 text-sm text-slate-600 dark:text-slate-300">
            <p className="flex items-center gap-2">
              <IconoLugar className="size-4 shrink-0 text-azul-500 dark:text-azul-300" aria-hidden />
              {etiqueta('lugar', objeto.lugar)}
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0 text-azul-500 dark:text-azul-300" aria-hidden />
              {fmt(textoFecha, { fecha: formatearFecha(objeto.fecha) })}
            </p>
            {objeto.estatus === 'reclamado' && objeto.reclamadoPor?.nombre && (
              <p className="flex items-center gap-2 font-medium text-dorado-800 dark:text-dorado-300">
                <HandHeart className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{fmt(L.tarjeta.reclamadoPor, { nombre: objeto.reclamadoPor.nombre })}</span>
              </p>
            )}
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
