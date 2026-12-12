import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ArrowRight, HandHeart, Megaphone, PackageCheck, Search, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { ICONO_CATEGORIA } from '../utils/iconos.js';
import { L } from '../labels';

const I = L.inicio;

const PASOS = [
  { Icono: Megaphone, titulo: I.paso1Titulo, texto: I.paso1Texto },
  { Icono: HandHeart, titulo: I.paso2Titulo, texto: I.paso2Texto },
  { Icono: PackageCheck, titulo: I.paso3Titulo, texto: I.paso3Texto },
];

const contenedor = { oculto: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } };
const aparecer = {
  oculto: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 22 } },
};

// Íconos de categorías flotando alrededor del signo de interrogación.
const FLOTANTES = Object.values(ICONO_CATEGORIA).slice(0, 6);
const POSICIONES = [
  'top-4 left-6',
  'top-10 right-4',
  'bottom-16 left-0',
  'bottom-4 right-10',
  'top-1/2 -left-6',
  'top-1/3 right-0',
];

export default function Inicio() {
  useTitulo(L.nav.inicio);
  const { autenticado } = useAuth();

  return (
    <>
      <section className="relative overflow-hidden bg-white text-azul-950 dark:bg-azul-950 dark:text-white">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -top-40 -right-32 size-[34rem] rounded-full bg-azul-100/70 blur-3xl dark:bg-azul-700/40" />
          <div className="absolute -bottom-48 -left-24 size-[30rem] rounded-full bg-dorado-100/70 blur-3xl dark:bg-dorado-500/15" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(11,42,91,0.07)_1px,transparent_0)] bg-[size:28px_28px] dark:bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.07)_1px,transparent_0)]" />
        </div>

        <div className="contenedor relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.2fr_1fr]">
          <motion.div variants={contenedor} initial="oculto" animate="visible">
            <motion.span
              variants={aparecer}
              className="inline-flex items-center gap-2 rounded-full border border-dorado-400/60 bg-dorado-50 px-3 py-1 text-xs font-semibold text-dorado-800 dark:border-dorado-400/40 dark:bg-dorado-500/10 dark:text-dorado-200"
            >
              <Sparkles className="size-3.5" aria-hidden />
              {I.heroEtiqueta}
            </motion.span>
            <motion.h1 variants={aparecer} className="mt-5 text-5xl font-black tracking-tight sm:text-7xl">
              <span className="bg-gradient-to-r from-azul-900 via-azul-700 to-azul-900 bg-clip-text text-transparent dark:from-dorado-200 dark:via-dorado-400 dark:to-dorado-500">{I.heroPregunta}</span>
            </motion.h1>
            <motion.p variants={aparecer} className="mt-3 text-xl font-semibold text-dorado-700 dark:text-azul-100">
              {L.app.eslogan}
            </motion.p>
            <motion.p variants={aparecer} className="mt-4 max-w-xl text-slate-600 dark:text-azul-200">
              {I.heroTexto}
            </motion.p>
            <motion.div variants={aparecer} className="mt-8 flex flex-wrap gap-3">
              <Link to="/objetos" className="btn-dorado px-6 py-3 text-base">
                <Search className="size-5" aria-hidden />
                {I.ctaBuscar}
              </Link>
              <Link
                to={autenticado ? '/objetos/nuevo' : '/login'}
                state={autenticado ? undefined : { desde: { pathname: '/objetos/nuevo' } }}
                className="btn-secundario px-6 py-3 text-base"
              >
                {I.ctaReportar}
                <ArrowRight className="size-5" aria-hidden />
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            className="relative mx-auto hidden size-80 lg:block"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 120, damping: 16 }}
            aria-hidden
          >
            <div className="absolute inset-10 flex items-center justify-center rounded-full border-4 border-dorado-500/70 bg-azul-900 shadow-[0_20px_60px_rgba(11,42,91,0.25)] dark:shadow-[0_0_80px_rgba(201,162,39,0.35)]">
              <motion.span
                className="text-[9rem] leading-none font-black text-dorado-400"
                animate={{ rotate: [0, -8, 8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                ?
              </motion.span>
            </div>
            {FLOTANTES.map((Icono, i) => (
              <motion.span
                key={i}
                className={`absolute flex size-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-azul-800 shadow-lg dark:border-white/10 dark:bg-azul-800/80 dark:text-dorado-300 dark:backdrop-blur ${POSICIONES[i]}`}
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
              >
                <Icono className="size-6" />
              </motion.span>
            ))}
          </motion.div>
        </div>
        <div className="h-1 bg-gradient-to-r from-transparent via-dorado-500 to-transparent" aria-hidden />
      </section>

      <section className="border-t border-slate-100 bg-slate-50/60 dark:border-transparent dark:bg-transparent">
        <div className="contenedor py-16 sm:py-20">
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center text-3xl font-extrabold text-azul-950 dark:text-white"
        >
          {I.comoFuncionaTitulo}
        </motion.h2>
        <motion.ol
          className="mt-10 grid gap-6 md:grid-cols-3"
          variants={contenedor}
          initial="oculto"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          {PASOS.map(({ Icono, titulo, texto }, i) => (
            <motion.li key={titulo} variants={aparecer} whileHover={{ y: -6 }} className="tarjeta relative overflow-hidden p-6">
              <span className="absolute -top-4 -right-2 text-8xl font-black text-azul-50 dark:text-azul-800/50" aria-hidden>
                {i + 1}
              </span>
              <span className="relative flex size-12 items-center justify-center rounded-2xl bg-azul-900 text-dorado-400 shadow-md dark:bg-azul-700">
                <Icono className="size-6" aria-hidden />
              </span>
              <h3 className="relative mt-4 text-lg font-bold text-azul-950 dark:text-white">{titulo}</h3>
              <p className="relative mt-1 text-sm text-slate-600 dark:text-slate-300">{texto}</p>
            </motion.li>
          ))}
        </motion.ol>
        </div>
      </section>
    </>
  );
}
