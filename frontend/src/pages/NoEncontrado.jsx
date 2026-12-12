import { Link } from 'react-router';
import { motion } from 'motion/react';
import { Home, Search } from 'lucide-react';
import { useTitulo } from '../hooks/useTitulo.js';
import { L } from '../labels';

const N = L.noEncontrado;

export default function NoEncontrado() {
  useTitulo(N.titulo);
  return (
    <div className="contenedor flex flex-col items-center py-20 text-center sm:py-28">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 14 }}
        className="relative"
      >
        <span className="bg-gradient-to-b from-dorado-300 to-dorado-600 bg-clip-text text-8xl font-black text-transparent sm:text-9xl">
          {N.codigo}
        </span>
        <motion.span
          className="absolute -top-2 -right-8 flex size-14 items-center justify-center rounded-full bg-azul-900 text-dorado-400 shadow-lg"
          animate={{ x: [0, 12, -6, 0], y: [0, -6, 4, 0], rotate: [0, 10, -10, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden
        >
          <Search className="size-7" />
        </motion.span>
      </motion.div>
      <h1 className="mt-6 text-2xl font-extrabold text-azul-950 sm:text-3xl dark:text-white">{N.titulo}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">{N.texto}</p>
      <Link to="/" className="btn-primario mt-8">
        <Home className="size-4" aria-hidden />
        {N.boton}
      </Link>
    </div>
  );
}
