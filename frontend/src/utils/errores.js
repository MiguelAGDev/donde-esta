import { L, fmt } from '../labels';

// Mensaje para el usuario: por código de la API → por estatus HTTP → genérico.
export function mensajeError(error) {
  if (!error) return L.errores.generico;
  if (error.status === 0) return L.errores.red;
  const porCodigo = error.codigo && L.errores.codigos[error.codigo];
  if (porCodigo) return fmt(porCodigo, error.detalles ?? {});
  return L.errores.http[error.status] ?? L.errores.generico;
}

// Errores por campo que manda la API en "detalles" (validación del servidor).
export function erroresDeCampos(error) {
  if (error?.codigo !== 'VALIDACION' || !error.detalles) return {};
  return Object.fromEntries(Object.entries(error.detalles).filter(([, v]) => typeof v === 'string'));
}
