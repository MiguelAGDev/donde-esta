import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { motion } from 'motion/react';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import { L } from '../../labels';

export default function Layout() {
  const location = useLocation();

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-lg bg-dorado-500 px-4 py-2 font-semibold text-azul-950 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {L.accesibilidad.saltarAlContenido}
      </a>
      <Navbar />
      <main id="contenido" className="flex-1">
        {/* Solo animación de entrada: la página anterior se desmonta al instante, así ninguna
            ruta que sale (p. ej. un <Navigate> de RutaProtegida) vuelve a ejecutarse con la URL nueva. */}
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <ScrollRestoration getKey={(loc) => loc.pathname + loc.search} />
    </div>
  );
}
