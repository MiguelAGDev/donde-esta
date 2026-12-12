import { motion } from 'motion/react';

// Encabezado de página: título con acento dorado, subtítulo y acciones a la derecha.
export default function Encabezado({ titulo, subtitulo, children }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <span className="mb-3 block h-1 w-12 rounded-full bg-dorado-500" aria-hidden />
        <h1 className="text-2xl font-extrabold tracking-tight text-azul-950 sm:text-3xl dark:text-white">{titulo}</h1>
        {subtitulo && <p className="mt-1 text-slate-600 dark:text-slate-300">{subtitulo}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </motion.header>
  );
}
