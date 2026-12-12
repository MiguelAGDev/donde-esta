import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { LayoutDashboard, LogIn, LogOut, Menu, Moon, Plus, Search, ShieldCheck, Sun, UserPlus, X, ClipboardList } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useTema } from '../../hooks/useTema.js';
import { L, fmt } from '../../labels';
import Logo from './Logo.jsx';

// El Inicio siempre muestra la barra simple (como sin sesión): sin enlaces, solo tema,
// "Iniciar sesión" y "Crear cuenta". Ahí ya está el botón "Buscar objetos".
function enlaces({ autenticado, esAdmin }, enInicio) {
  if (enInicio) return [];
  return [
    { to: '/objetos', texto: L.nav.objetos, Icono: Search, end: true },
    autenticado && { to: '/objetos/nuevo', texto: L.nav.reportar, Icono: Plus },
    autenticado && { to: '/mis-reportes', texto: L.nav.misReportes, Icono: ClipboardList },
    esAdmin && { to: '/admin', texto: L.nav.panelAdmin, Icono: LayoutDashboard },
  ].filter(Boolean);
}

const claseEnlace = ({ isActive }) =>
  `relative inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'text-dorado-300' : 'text-azul-100 hover:bg-white/10 hover:text-white'
  }`;

function BotonTema() {
  const { oscuro, alternar } = useTema();
  return (
    <button
      type="button"
      onClick={alternar}
      className="relative flex size-9 items-center justify-center overflow-hidden rounded-lg text-azul-100 transition hover:bg-white/10 hover:text-dorado-300"
      aria-label={L.tema.cambiar}
      title={oscuro ? L.tema.claro : L.tema.oscuro}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={oscuro ? 'sol' : 'luna'}
          initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.2 }}
        >
          {oscuro ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export default function Navbar() {
  const auth = useAuth();
  const { autenticado, usuario, esAdmin, cerrarSesion } = auth;
  const [abierto, setAbierto] = useState(false);
  const location = useLocation();
  const enInicio = location.pathname === '/';
  const lista = enlaces(auth, enInicio);
  const conSesion = autenticado && !enInicio;
  // Con sesión abierta, "Iniciar sesión" y "Crear cuenta" del Inicio llevan directo a su sección.
  const destinoLogin = autenticado ? (esAdmin ? '/admin' : '/objetos') : '/login';
  const destinoRegistro = autenticado ? destinoLogin : '/registro';

  // Cierra el menú móvil al navegar.
  const [ruta, setRuta] = useState(location.pathname);
  if (ruta !== location.pathname) {
    setRuta(location.pathname);
    setAbierto(false);
  }

  useEffect(() => {
    if (!abierto) return undefined;
    const alTeclear = (e) => e.key === 'Escape' && setAbierto(false);
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [abierto]);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-dorado-500 bg-azul-900 text-white shadow-md dark:bg-azul-950">
      <nav className="contenedor flex h-16 items-center justify-between gap-4">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {lista.map(({ to, texto, Icono, end }) => (
            <li key={to}>
              <NavLink to={to} end={end} className={claseEnlace}>
                {({ isActive }) => (
                  <>
                    <Icono className="size-4" aria-hidden />
                    {texto}
                    {isActive && (
                      <motion.span
                        layoutId="subrayado-nav"
                        className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-dorado-400"
                      />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          <BotonTema />
          {conSesion ? (
            <>
              <span className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-sm">
                {esAdmin && <ShieldCheck className="size-4 text-dorado-300" aria-hidden />}
                <span className="max-w-40 truncate font-medium">{fmt(L.nav.saludo, { nombre: usuario.nombre.split(' ')[0] })}</span>
                {esAdmin && (
                  <span className="rounded-full bg-dorado-500 px-2 py-0.5 text-[10px] font-bold uppercase text-azul-950">
                    {L.nav.etiquetaAdmin}
                  </span>
                )}
              </span>
              <button type="button" onClick={() => cerrarSesion()} className="btn text-azul-100 hover:bg-white/10 hover:text-white">
                <LogOut className="size-4" aria-hidden />
                {L.nav.cerrarSesion}
              </button>
            </>
          ) : (
            <>
              <Link to={destinoLogin} className="btn text-azul-100 hover:bg-white/10 hover:text-white">
                <LogIn className="size-4" aria-hidden />
                {L.nav.iniciarSesion}
              </Link>
              <Link to={destinoRegistro} className="btn-dorado">
                <UserPlus className="size-4" aria-hidden />
                {L.nav.registrarse}
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <BotonTema />
          <button
            type="button"
            onClick={() => setAbierto((a) => !a)}
            className="flex size-9 items-center justify-center rounded-lg text-azul-100 hover:bg-white/10"
            aria-label={abierto ? L.nav.cerrarMenu : L.nav.abrirMenu}
            aria-expanded={abierto}
            aria-controls="menu-movil"
          >
            {abierto ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {abierto && (
          <motion.div
            id="menu-movil"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-white/10 lg:hidden"
          >
            <ul className="contenedor flex flex-col gap-1 py-3">
              {lista.map(({ to, texto, Icono, end }) => (
                <li key={to}>
                  <NavLink to={to} end={end} className={claseEnlace}>
                    <Icono className="size-4" aria-hidden />
                    {texto}
                  </NavLink>
                </li>
              ))}
              <li className="mt-2 border-t border-white/10 pt-3">
                {conSesion ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-azul-100">{fmt(L.nav.saludo, { nombre: usuario.nombre.split(' ')[0] })}</span>
                    <button type="button" onClick={() => cerrarSesion()} className="btn text-azul-100 hover:bg-white/10">
                      <LogOut className="size-4" aria-hidden />
                      {L.nav.cerrarSesion}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link to={destinoLogin} className="btn border border-white/20 text-white hover:bg-white/10">
                      {L.nav.iniciarSesion}
                    </Link>
                    <Link to={destinoRegistro} className="btn-dorado">
                      {L.nav.registrarse}
                    </Link>
                  </div>
                )}
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
