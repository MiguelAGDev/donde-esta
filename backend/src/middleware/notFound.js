import { ApiError } from '../utils/ApiError.js';
import { MENSAJES as M } from '../constants/mensajes.js';

// 404 para cualquier ruta que no exista.
export function notFound(req, _res, next) {
  next(
    new ApiError(404, M.rutaNoEncontrada(req.method, req.originalUrl), {
      codigo: 'RUTA_NO_ENCONTRADA',
    })
  );
}
