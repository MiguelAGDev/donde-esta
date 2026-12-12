import { MENSAJES as M } from '../constants/mensajes.js';

// Error con estatus HTTP + código para el frontend (errores.codigos en es.json).
export class ApiError extends Error {
  constructor(status, mensaje, { codigo, detalles } = {}) {
    super(mensaje);
    this.name = 'ApiError';
    this.status = status;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

export const errores = {
  validacion: (detalles) => new ApiError(400, M.validacion, { codigo: 'VALIDACION', detalles }),
  idInvalido: () => new ApiError(404, M.idInvalido, { codigo: 'ID_INVALIDO' }),
  objetoNoEncontrado: () => new ApiError(404, M.objetoNoEncontrado, { codigo: 'NO_ENCONTRADO' }),
  sinSesion: () => new ApiError(401, M.sinSesion, { codigo: 'SIN_SESION' }),
  tokenInvalido: () => new ApiError(401, M.tokenInvalido, { codigo: 'TOKEN_INVALIDO' }),
  tokenExpirado: () => new ApiError(401, M.tokenExpirado, { codigo: 'TOKEN_EXPIRADO' }),
  soloAdmin: () => new ApiError(403, M.soloAdmin, { codigo: 'SOLO_ADMIN' }),
};
