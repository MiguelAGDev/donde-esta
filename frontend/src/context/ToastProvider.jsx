import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { ToastContext } from './contextos.js';
import { L } from '../labels';

const DURACION_MS = 4500;

const ESTILOS = {
  exito: { Icono: CircleCheck, clase: 'border-emerald-500/40 text-emerald-700 dark:text-emerald-300' },
  error: { Icono: TriangleAlert, clase: 'border-rose-500/40 text-rose-700 dark:text-rose-300' },
  info: { Icono: Info, clase: 'border-dorado-500/50 text-azul-800 dark:text-dorado-300' },
};

let siguienteId = 1;

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const quitar = useCallback((id) => setToasts((lista) => lista.filter((t) => t.id !== id)), []);

  const mostrar = useCallback(
    (tipo, mensaje) => {
      const id = siguienteId++;
      setToasts((lista) => [...lista.slice(-3), { id, tipo, mensaje }]);
      setTimeout(() => quitar(id), DURACION_MS);
    },
    [quitar]
  );

  const toast = useMemo(
    () => ({
      exito: (mensaje) => mostrar('exito', mensaje),
      error: (mensaje) => mostrar('error', mensaje),
      info: (mensaje) => mostrar('info', mensaje),
    }),
    [mostrar]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end"
        aria-live="polite"
        role="status"
      >
        <AnimatePresence initial={false}>
          {toasts.map(({ id, tipo, mensaje }) => {
            const { Icono, clase } = ESTILOS[tipo];
            return (
              <motion.div
                key={id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border bg-white/95 px-4 py-3 shadow-lg backdrop-blur dark:bg-azul-900/95 ${clase}`}
              >
                <Icono className="mt-0.5 size-5 shrink-0" aria-hidden />
                <p className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-100">{mensaje}</p>
                <button
                  type="button"
                  onClick={() => quitar(id)}
                  className="rounded-md p-0.5 text-slate-400 transition hover:text-slate-700 dark:hover:text-white"
                  aria-label={L.comun.cerrar}
                >
                  <X className="size-4" aria-hidden />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
