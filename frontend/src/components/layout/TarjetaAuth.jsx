import { motion } from 'motion/react';

// Contenedor de Login / Registro / Verificar: tarjeta centrada con franja dorada sobre fondo claro.
export default function TarjetaAuth({ Icono, titulo, subtitulo, children, pie }) {
  return (
    <div className="relative overflow-hidden py-10 sm:py-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-azul-50 to-transparent dark:from-azul-900" aria-hidden />
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        className="contenedor relative max-w-md"
      >
        <div className="tarjeta overflow-hidden shadow-xl">
          <div className="h-1.5 bg-gradient-to-r from-dorado-300 via-dorado-500 to-dorado-700" aria-hidden />
          <div className="p-6 sm:p-8">
            {Icono && (
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-azul-900 text-dorado-400 shadow-md dark:bg-azul-700">
                <Icono className="size-7" aria-hidden />
              </span>
            )}
            <h1 className="mt-4 text-center text-2xl font-extrabold text-azul-950 dark:text-white">{titulo}</h1>
            {subtitulo && <p className="mt-1 text-center text-sm text-slate-600 dark:text-slate-300">{subtitulo}</p>}
            <div className="mt-6">{children}</div>
          </div>
          {pie && (
            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-center text-sm text-slate-600 dark:border-azul-800 dark:bg-azul-950/40 dark:text-slate-300">
              {pie}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
