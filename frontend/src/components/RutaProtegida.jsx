import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';

// Envuelve rutas que requieren sesión (y opcionalmente rol admin).
export default function RutaProtegida({ soloAdmin = false }) {
  const { autenticado, esAdmin, salioPorSuCuenta } = useAuth();
  const location = useLocation();

  if (!autenticado && salioPorSuCuenta) return <Navigate to="/" replace />;
  if (!autenticado) return <Navigate to="/login" replace state={{ desde: { pathname: location.pathname, search: location.search } }} />;
  if (soloAdmin && !esAdmin) return <Navigate to="/objetos" replace />;
  return <Outlet />;
}
