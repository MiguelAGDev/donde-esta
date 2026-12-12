import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import env from '../config/env.js';
import { VERIFICACION } from '../constants/catalogos.js';

export function correoInstitucional(numeroControl) {
  return `alu.${numeroControl}@${env.correoDominio}`;
}

// Genera un código de 6 dígitos y lo deja (hasheado) en el usuario.
// Devuelve el código en claro para enviarlo por correo.
export async function asignarCodigo(usuario) {
  const codigo = crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
  usuario.codigoVerificacion = await bcrypt.hash(codigo, 10);
  usuario.codigoExpira = new Date(Date.now() + VERIFICACION.minutosVigencia * 60 * 1000);
  usuario.codigoEnviadoEn = new Date();
  usuario.codigoIntentos = 0;
  return codigo;
}

// Segundos que faltan para poder pedir otro código (0 si ya se puede).
export function segundosParaReenvio(usuario) {
  if (!usuario.codigoEnviadoEn) return 0;
  const transcurridos = (Date.now() - usuario.codigoEnviadoEn.getTime()) / 1000;
  return Math.max(0, Math.ceil(VERIFICACION.segundosEntreEnvios - transcurridos));
}

export function limpiarCodigo(usuario) {
  usuario.codigoVerificacion = undefined;
  usuario.codigoExpira = undefined;
  usuario.codigoEnviadoEn = undefined;
  usuario.codigoIntentos = 0;
}
