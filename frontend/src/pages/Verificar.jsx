import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { LoaderCircle, MailCheck, RotateCw } from 'lucide-react';
import TarjetaAuth from '../components/layout/TarjetaAuth.jsx';
import { Entrada } from '../components/ui/Campo.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { api } from '../services/api.js';
import { SEGUNDOS_REENVIO, correoInstitucional } from '../config.js';
import { REGEX, validarVerificacion } from '../utils/validaciones.js';
import { erroresDeCampos, mensajeError } from '../utils/errores.js';
import { borrarRegistro, guardarRegistro, leerRegistro } from '../utils/registro.js';
import { L, fmt } from '../labels';

const T = L.auth.verificar;

export default function Verificar() {
  useTitulo(T.titulo);
  const { autenticado } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // El registro guardado solo aplica si es del mismo número de control que llegó por la navegación.
  const [registro, setRegistro] = useState(() => {
    const guardado = leerRegistro();
    const pedido = location.state?.numeroControl;
    return guardado && (!pedido || guardado.numeroControl === pedido) ? guardado : null;
  });
  const [datos, setDatos] = useState({ numeroControl: registro?.numeroControl ?? location.state?.numeroControl ?? '', codigo: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [ahora, setAhora] = useState(() => Date.now());

  const restantes = registro?.enviadoEn ? Math.max(0, Math.ceil(SEGUNDOS_REENVIO - (ahora - registro.enviadoEn) / 1000)) : 0;

  useEffect(() => {
    if (restantes <= 0) return undefined;
    const id = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, [restantes]);

  if (autenticado) return <Navigate to="/objetos" replace />;

  const numeroControl = datos.numeroControl.trim();
  const correo = registro?.correo ?? (REGEX.numeroControl.test(numeroControl) ? correoInstitucional(numeroControl) : null);

  const cambiar = (campo) => (e) => {
    const valor = e.target.value.replace(/\D/g, '');
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores(({ [campo]: _, ...resto }) => resto);
  };

  const irALogin = () => {
    borrarRegistro();
    navigate('/login', { replace: true, state: { numeroControl } });
  };

  // Marca el momento del último envío (o lo calcula a partir de los segundos que pide esperar la API).
  const marcarEnvio = (enviadoEn, extra = {}) => {
    const nuevo = { ...registro, numeroControl, enviadoEn, ...extra };
    guardarRegistro(nuevo);
    setRegistro(nuevo);
    setAhora(Date.now());
  };

  async function enviar(e) {
    e.preventDefault();
    const encontrados = validarVerificacion(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length) return;

    setEnviando(true);
    try {
      await api.auth.verificar(numeroControl, datos.codigo);
      toast.exito(L.toasts.cuentaVerificada);
      irALogin();
    } catch (error) {
      setEnviando(false);
      if (error.codigo === 'YA_VERIFICADO') {
        toast.info(mensajeError(error));
        irALogin();
        return;
      }
      const deCampos = erroresDeCampos(error);
      if (['CODIGO_INCORRECTO', 'CODIGO_VENCIDO', 'INTENTOS_AGOTADOS'].includes(error.codigo)) deCampos.codigo = mensajeError(error);
      if (error.codigo === 'USUARIO_NO_ENCONTRADO') deCampos.numeroControl = mensajeError(error);
      setErrores(deCampos);
      toast.error(mensajeError(error));
    }
  }

  async function reenviar() {
    const errorNumero = validarVerificacion({ numeroControl, codigo: '000000' }).numeroControl;
    if (errorNumero) {
      setErrores({ numeroControl: errorNumero });
      return;
    }
    setReenviando(true);
    try {
      const respuesta = await api.auth.reenviarCodigo(numeroControl);
      marcarEnvio(Date.now(), { correo: respuesta.correo });
      toast.exito(L.toasts.codigoReenviado);
    } catch (error) {
      if (error.codigo === 'ESPERA_REENVIO' && error.detalles?.segundos) {
        marcarEnvio(Date.now() - (SEGUNDOS_REENVIO - error.detalles.segundos) * 1000);
      }
      if (error.codigo === 'YA_VERIFICADO') {
        toast.info(mensajeError(error));
        irALogin();
        return;
      }
      toast.error(mensajeError(error));
    } finally {
      setReenviando(false);
    }
  }

  return (
    <TarjetaAuth
      Icono={MailCheck}
      titulo={registro?.nombre ? fmt(T.bienvenida, { nombre: registro.nombre.split(' ')[0] }) : T.titulo}
      subtitulo={correo ? fmt(T.subtitulo, { correo }) : null}
      pie={
        <>
          {L.auth.registro.conCuenta}{' '}
          <Link to="/login" className="font-semibold text-azul-700 hover:underline dark:text-dorado-300">
            {L.auth.registro.irLogin}
          </Link>
        </>
      }
    >
      <form onSubmit={enviar} noValidate className="space-y-4">
        {!registro && (
          <Entrada
            etiqueta={T.numeroControl}
            placeholder={L.auth.registro.numeroControlPlaceholder}
            inputMode="numeric"
            maxLength={8}
            value={datos.numeroControl}
            onChange={cambiar('numeroControl')}
            error={errores.numeroControl}
          />
        )}
        <Entrada
          etiqueta={T.codigo}
          placeholder={T.codigoPlaceholder}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          autoFocus
          value={datos.codigo}
          onChange={cambiar('codigo')}
          error={errores.codigo}
          className="text-center font-mono text-2xl tracking-[0.5em]"
        />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {T.vence} {T.revisaSpam}
        </p>
        <button type="submit" className="btn-primario w-full py-3" disabled={enviando}>
          {enviando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
          {enviando ? T.verificando : T.boton}
        </button>
        <button type="button" className="btn-fantasma w-full" onClick={reenviar} disabled={reenviando || restantes > 0}>
          <RotateCw className={`size-4 ${reenviando ? 'animate-spin' : ''}`} aria-hidden />
          {restantes > 0 ? fmt(T.reenviarEn, { segundos: restantes }) : T.reenviar}
        </button>
      </form>
    </TarjetaAuth>
  );
}
