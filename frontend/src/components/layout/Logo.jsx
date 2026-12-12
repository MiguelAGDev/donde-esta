import { Link } from 'react-router';
import { motion } from 'motion/react';
import { L } from '../../labels';

export default function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label={L.app.nombre}>
      <motion.span
        className="flex size-9 items-center justify-center rounded-full border-2 border-dorado-500 bg-azul-950 text-lg font-black text-dorado-400"
        whileHover={{ rotate: [0, -12, 12, 0] }}
        transition={{ duration: 0.5 }}
        aria-hidden
      >
        ?
      </motion.span>
      <span className="text-lg font-extrabold tracking-tight text-azul-900 group-hover:text-azul-700 dark:text-white dark:group-hover:text-dorado-200">{L.app.nombre}</span>
    </Link>
  );
}
