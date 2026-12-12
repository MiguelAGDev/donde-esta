import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { LoaderCircle, LogIn, MailWarning } from 'lucide-react';
import TarjetaAuth from '../components/layout/TarjetaAuth.jsx';
import { Entrada, EntradaPassword } from '../components/ui/Campo.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { validarLogin } from '../utils/validaciones.js';
import { erroresDeCampos, mensajeError } from '../utils/errores.js';
import { L, fmt } from '../labels';

const T = L.auth.login;

// Ruta a la que se vuelve después de entrar (la que pidió RutaProtegida, o el listado).
function destino(desde) {
  if (!desde?.pathname || ['/login', '/registro', '/verificar'].includes(desde.pathname)) return '/objetos';
  return `${desde.pathname}${desde.search ?? ''}`;
}

export default function Login() {
  useTitulo(T.titulo);
  const { autenticado, iniciarSesion } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [datos, setDatos] = useState({ numeroControl: location.state?.numeroControl ?? '', password: '' });
  const [errores, setErrores] = useState({});
  const [noVerificado, setNoVerificado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  if (autenticado && !enviando) return <Navigate to={destino(location.state?.desde)} replace />;

  const cambiar = (campo) => (e) => {
    setDatos((d) => ({ ...d, [campo]: e.target.value }));
    setErrores(({ [campo]: _, ...resto }) => resto);
  };

  async function enviar(e) {
    e.preventDefault();
    const encontrados = validarLogin(datos);
    setErrores(encontrados);
    setNoVerificado(false);
    if (Object.keys(encontrados).length) return;

    setEnviando(true);
    try {
      const usuario = await iniciarSesion(datos.numeroControl, datos.password);
      toast.exito(fmt(L.toasts.bienvenida, { nombre: usuario.nombre.split(' ')[0] }));
      navigate(destino(location.state?.desde), { replace: true });
    } catch (error) {
      setEnviando(false);
      if (error.codigo === 'NO_VERIFICADO') {
        setNoVerificado(true);
        return;
      }
      setErrores(erroresDeCampos(error));
      toast.error(mensajeError(error));
    }
  }

  return (
    <TarjetaAuth
      Icono={LogIn}
      titulo={T.titulo}
      subtitulo={T.subtitulo}
      pie={
        <>
          {T.sinCuenta}{' '}
          <Link to="/registro" className="font-semibold text-azul-700 hover:underline dark:text-dorado-300">
            {T.irRegistro}
          </Link>
        </>
      }
    >
      <form onSubmit={enviar} noValidate className="space-y-4">
        <AnimatePresence>
          {noVerificado && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              role="alert"
              className="overflow-hidden"
            >
              <div className="flex items-start gap-3 rounded-xl border border-dorado-300 bg-dorado-50 p-3 text-sm text-dorado-900 dark:border-dorado-600/50 dark:bg-dorado-500/10 dark:text-dorado-100">
                <MailWarning className="mt-0.5 size-5 shrink-0" aria-hidden />
                <div>
                  <p className="font-semibold">{T.noVerificado}</p>
                  <Link
                    to="/verificar"
                    state={{ numeroControl: datos.numeroControl.trim() }}
                    className="font-semibold text-azul-800 underline underline-offset-2 dark:text-dorado-300"
                  >
                    {T.irVerificar}
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Entrada
          etiqueta={T.numeroControl}
          placeholder={T.numeroControlPlaceholder}
          autoComplete="username"
          autoFocus={!datos.numeroControl}
          value={datos.numeroControl}
          onChange={cambiar('numeroControl')}
          error={errores.numeroControl}
        />
        <EntradaPassword
          etiqueta={T.password}
          autoComplete="current-password"
          autoFocus={Boolean(datos.numeroControl)}
          value={datos.password}
          onChange={cambiar('password')}
          error={errores.password}
        />
        <button type="submit" className="btn-primario w-full py-3" disabled={enviando}>
          {enviando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
          {enviando ? T.entrando : T.boton}
        </button>
      </form>
    </TarjetaAuth>
  );
}
