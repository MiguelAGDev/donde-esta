import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { AuthContext } from './contextos.js';
import { api, EVENTO_SESION_EXPIRADA } from '../services/api.js';
import { CLAVES } from '../config.js';
import { useToast } from '../hooks/useToast.js';
import { L } from '../labels';

// Momento (ms) en que vence el JWT, leyendo su "exp".
function vencimiento(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(base64));
    return exp ? exp * 1000 : null;
  } catch {
    return null;
  }
}

function leerSesion() {
  try {
    const sesion = JSON.parse(localStorage.getItem(CLAVES.sesion));
    const vence = sesion?.token && vencimiento(sesion.token);
    if (!sesion?.usuario || !vence || vence <= Date.now()) {
      localStorage.removeItem(CLAVES.sesion);
      return null;
    }
    return sesion;
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion);
  // true tras "Cerrar sesión": RutaProtegida manda al inicio en vez de a /login.
  const [salioPorSuCuenta, setSalioPorSuCuenta] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const cerrarSesion = useCallback(
    (motivo) => {
      if (motivo === 'expirada') {
        // Se queda donde está: si la página es protegida, RutaProtegida manda a /login
        // y recuerda la ruta para volver después de entrar.
        localStorage.removeItem(CLAVES.sesion);
        setSesion(null);
        toast.info(L.toasts.sesionExpirada);
        return;
      }
      localStorage.removeItem(CLAVES.sesion);
      setSalioPorSuCuenta(true);
      setSesion(null);
      toast.info(L.toasts.sesionCerrada);
      navigate('/');
    },
    [navigate, toast]
  );

  const iniciarSesion = useCallback(async (numeroControl, password) => {
    const { token, usuario } = await api.auth.login(numeroControl.trim(), password);
    const nueva = { token, usuario };
    localStorage.setItem(CLAVES.sesion, JSON.stringify(nueva));
    setSalioPorSuCuenta(false);
    setSesion(nueva);
    return usuario;
  }, []);

  // La API avisó que el token ya no sirve (401 TOKEN_EXPIRADO / TOKEN_INVALIDO).
  useEffect(() => {
    const alExpirar = () => cerrarSesion('expirada');
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, [cerrarSesion]);

  // Cierre automático cuando vence el JWT (2 h), aunque el usuario no haga peticiones.
  useEffect(() => {
    if (!sesion) return undefined;
    const vence = vencimiento(sesion.token);
    if (!vence) return undefined;
    const espera = Math.min(Math.max(vence - Date.now(), 0), 2 ** 31 - 1);
    const id = setTimeout(() => cerrarSesion('expirada'), espera);
    return () => clearTimeout(id);
  }, [sesion, cerrarSesion]);

  const valor = useMemo(() => {
    const usuario = sesion?.usuario ?? null;
    return {
      usuario,
      autenticado: Boolean(usuario),
      esAdmin: usuario?.rol === 'admin',
      salioPorSuCuenta,
      iniciarSesion,
      cerrarSesion,
    };
  }, [sesion, salioPorSuCuenta, iniciarSesion, cerrarSesion]);

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
