import mongoose from 'mongoose';
import env from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { MENSAJES as M } from '../constants/mensajes.js';

function mensajeDeCampo(error) {
  if (error.name === 'CastError') {
    return error.kind === 'date' || error.kind === 'Date' ? M.campos.fechaInvalida : M.campos.valorInvalido;
  }
  return error.message;
}

// Formato único: { error, codigo?, detalles? }. Siempre va al final de app.js.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  let status = 500;
  let cuerpo = { error: M.errorInterno, codigo: 'ERROR_INTERNO' };

  if (err instanceof ApiError) {
    status = err.status;
    cuerpo = { error: err.message, codigo: err.codigo, detalles: err.detalles };
  } else if (err instanceof mongoose.Error.ValidationError) {
    const detalles = {};
    for (const [campo, error] of Object.entries(err.errors)) {
      detalles[campo] = mensajeDeCampo(error);
    }
    status = 400;
    cuerpo = { error: M.validacion, codigo: 'VALIDACION', detalles };
  } else if (err instanceof mongoose.Error.CastError) {
    status = err.path === '_id' ? 404 : 400;
    cuerpo =
      err.path === '_id'
        ? { error: M.idInvalido, codigo: 'ID_INVALIDO' }
        : { error: M.validacion, codigo: 'VALIDACION', detalles: { [err.path]: mensajeDeCampo(err) } };
  } else if (err?.code === 11000) {
    status = 409;
    cuerpo = { error: M.yaExiste, codigo: 'YA_EXISTE' };
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    cuerpo = { error: M.jsonInvalido, codigo: 'JSON_INVALIDO' };
  } else if (err?.type === 'entity.too.large') {
    status = 413;
    cuerpo = { error: M.cuerpoMuyGrande, codigo: 'CUERPO_MUY_GRANDE' };
  }

  if (status >= 500) {
    if (err instanceof ApiError) {
      // Error esperado (p. ej. correo no enviado): basta una línea en el log.
      console.error(`[error] ${req.method} ${req.originalUrl} → ${status} ${err.codigo}`);
    } else {
      console.error(`[error] ${req.method} ${req.originalUrl}`, err);
      if (!env.esProduccion) cuerpo.stack = err?.stack;
    }
  }

  res.status(status).json(cuerpo);
}
