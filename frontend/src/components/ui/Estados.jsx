import { motion } from 'motion/react';
import { Inbox, LoaderCircle, RefreshCw, TriangleAlert } from 'lucide-react';
import { L } from '../../labels';

export function EstadoVacio({ Icono = Inbox, titulo, texto, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="tarjeta flex flex-col items-center px-6 py-14 text-center"
    >
      <span className="flex size-16 items-center justify-center rounded-full bg-dorado-100 text-dorado-700 dark:bg-dorado-500/15 dark:text-dorado-300">
        <Icono className="size-8" aria-hidden />
      </span>
      <h2 className="mt-4 text-lg font-bold text-azul-950 dark:text-white">{titulo}</h2>
      {texto && <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">{texto}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </motion.div>
  );
}

export function EstadoError({ titulo, texto, onReintentar }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      role="alert"
      className="tarjeta flex flex-col items-center border-rose-200 px-6 py-14 text-center dark:border-rose-500/30"
    >
      <span className="flex size-16 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/15">
        <TriangleAlert className="size-8" aria-hidden />
      </span>
      <h2 className="mt-4 text-lg font-bold text-azul-950 dark:text-white">{titulo}</h2>
      {texto && <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">{texto}</p>}
      {onReintentar && (
        <button type="button" className="btn-secundario mt-5" onClick={onReintentar}>
          <RefreshCw className="size-4" aria-hidden />
          {L.comun.reintentar}
        </button>
      )}
    </motion.div>
  );
}

export function Cargando({ texto = L.comun.cargando }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-slate-500 dark:text-slate-400" role="status">
      <LoaderCircle className="size-6 animate-spin text-dorado-500" aria-hidden />
      <span className="text-sm font-medium">{texto}</span>
    </div>
  );
}
