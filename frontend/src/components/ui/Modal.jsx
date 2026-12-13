import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { LoaderCircle, TriangleAlert } from 'lucide-react';
import { L } from '../../labels';

// Modal de confirmación (Eliminar / Cerrar caso / Reclamar). "children" va debajo del texto (ej. un campo).
export default function Modal({ abierto, titulo, texto, textoConfirmar, peligro = false, cargando = false, onConfirmar, onCancelar, children }) {
  const idTitulo = useId();
  const idTexto = useId();
  const botonCancelar = useRef(null);
  const dialogo = useRef(null);

  // El foco se mueve solo al abrir: al primer campo (si hay) o a "Cancelar".
  useEffect(() => {
    if (abierto) (dialogo.current?.querySelector('input') ?? botonCancelar.current)?.focus();
  }, [abierto]);

  useEffect(() => {
    if (!abierto) return undefined;
    const alTeclear = (e) => e.key === 'Escape' && !cargando && onCancelar();
    window.addEventListener('keydown', alTeclear);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', alTeclear);
      document.body.style.overflow = overflow;
    };
  }, [abierto, cargando, onCancelar]);

  return createPortal(
    <AnimatePresence>
      {abierto && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-azul-950/60 p-4 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !cargando && onCancelar()}
        >
          <motion.div
            ref={dialogo}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={idTitulo}
            aria-describedby={idTexto}
            className="tarjeta w-full max-w-md p-6 shadow-2xl"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-full ${
                  peligro ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/15' : 'bg-dorado-100 text-dorado-700 dark:bg-dorado-500/15 dark:text-dorado-300'
                }`}
              >
                <TriangleAlert className="size-5" aria-hidden />
              </span>
              <div>
                <h2 id={idTitulo} className="text-lg font-bold text-azul-950 dark:text-white">
                  {titulo}
                </h2>
                <p id={idTexto} className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {texto}
                </p>
              </div>
            </div>
            {children && <div className="mt-5">{children}</div>}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button ref={botonCancelar} type="button" className="btn-secundario" onClick={onCancelar} disabled={cargando}>
                {L.comun.cancelar}
              </button>
              <button type="button" className={peligro ? 'btn-peligro' : 'btn-primario'} onClick={onConfirmar} disabled={cargando}>
                {cargando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
                {textoConfirmar}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
