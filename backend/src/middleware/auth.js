import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import Usuario from '../models/Usuario.js';
import { errores } from '../utils/ApiError.js';

function extraerToken(req) {
  const [esquema, token] = (req.headers.authorization || '').split(' ');
  return esquema === 'Bearer' && token ? token : null;
}

async function usuarioDesdeToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch (error) {
    throw error.name === 'TokenExpiredError' ? errores.tokenExpirado() : errores.tokenInvalido();
  }
  const usuario = await Usuario.findById(payload.id);
  if (!usuario) throw errores.tokenInvalido();
  return usuario;
}

export function firmarToken(usuario) {
  return jwt.sign({ id: usuario._id.toString(), rol: usuario.rol }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

// Exige "Authorization: Bearer <token>" válido → req.usuario.
export async function requireAuth(req, _res, next) {
  const token = extraerToken(req);
  if (!token) throw errores.sinSesion();
  req.usuario = await usuarioDesdeToken(token);
  next();
}

// Si llega un token válido → req.usuario; si no llega o no sirve, sigue como anónimo.
export async function optionalAuth(req, _res, next) {
  const token = extraerToken(req);
  if (token) {
    try {
      req.usuario = await usuarioDesdeToken(token);
    } catch {
      req.usuario = undefined;
    }
  }
  next();
}

// Usar después de requireAuth.
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) throw errores.soloAdmin();
    next();
  };
}
