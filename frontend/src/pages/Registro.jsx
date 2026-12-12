import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { LoaderCircle, Mail, UserPlus } from 'lucide-react';
import TarjetaAuth from '../components/layout/TarjetaAuth.jsx';
import { Entrada, EntradaPassword } from '../components/ui/Campo.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { api } from '../services/api.js';
import { correoInstitucional } from '../config.js';
import { REGEX, validarRegistro } from '../utils/validaciones.js';
import { erroresDeCampos, mensajeError } from '../utils/errores.js';
import { guardarRegistro } from '../utils/registro.js';
import { L, fmt } from '../labels';

const T = L.auth.registro;

export default function Registro() {
  useTitulo(T.titulo);
  const { autenticado } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [datos, setDatos] = useState({ numeroControl: '', password: '', confirmar: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  if (autenticado) return <Navigate to="/objetos" replace />;

  const cambiar = (campo) => (e) => {
    const valor = campo === 'numeroControl' ? e.target.value.replace(/\D/g, '') : e.target.value;
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores(({ [campo]: _, ...resto }) => resto);
  };

  async function enviar(e) {
    e.preventDefault();
    const encontrados = validarRegistro(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length) return;

    setEnviando(true);
    try {
      const respuesta = await api.auth.registro(datos.numeroControl.trim(), datos.password);
      guardarRegistro({
        numeroControl: respuesta.numeroControl,
        nombre: respuesta.nombre,
        correo: respuesta.correo,
        enviadoEn: Date.now(),
      });
      toast.exito(L.toasts.cuentaCreada);
      navigate('/verificar', { state: { numeroControl: respuesta.numeroControl } });
    } catch (error) {
      setEnviando(false);
      const deCampos = erroresDeCampos(error);
      if (['NO_EN_PADRON', 'YA_REGISTRADO'].includes(error.codigo)) deCampos.numeroControl = mensajeError(error);
      setErrores(deCampos);
      toast.error(mensajeError(error));
    }
  }

  const correo = REGEX.numeroControl.test(datos.numeroControl) ? correoInstitucional(datos.numeroControl) : null;

  return (
    <TarjetaAuth
      Icono={UserPlus}
      titulo={T.titulo}
      subtitulo={T.subtitulo}
      pie={
        <>
          {T.conCuenta}{' '}
          <Link to="/login" className="font-semibold text-azul-700 hover:underline dark:text-dorado-300">
            {T.irLogin}
          </Link>
        </>
      }
    >
      <form onSubmit={enviar} noValidate className="space-y-4">
        <div>
          <Entrada
            etiqueta={T.numeroControl}
            placeholder={T.numeroControlPlaceholder}
            inputMode="numeric"
            maxLength={8}
            autoComplete="username"
            autoFocus
            value={datos.numeroControl}
            onChange={cambiar('numeroControl')}
            error={errores.numeroControl}
          />
          <AnimatePresence>
            {correo && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-2 flex items-center gap-2 rounded-lg bg-azul-50 px-3 py-2 text-xs text-azul-800 dark:bg-azul-800/60 dark:text-azul-100"
              >
                <Mail className="size-4 shrink-0 text-dorado-600 dark:text-dorado-400" aria-hidden />
                <span className="break-all">{fmt(T.correoDestino, { correo })}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <EntradaPassword
          etiqueta={T.password}
          ayuda={T.passwordAyuda}
          autoComplete="new-password"
          value={datos.password}
          onChange={cambiar('password')}
          error={errores.password}
        />
        <EntradaPassword
          etiqueta={T.confirmarPassword}
          autoComplete="new-password"
          value={datos.confirmar}
          onChange={cambiar('confirmar')}
          error={errores.confirmar}
        />
        <button type="submit" className="btn-primario w-full py-3" disabled={enviando}>
          {enviando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
          {enviando ? T.creando : T.boton}
        </button>
      </form>
    </TarjetaAuth>
  );
}
