import bcrypt from 'bcryptjs';
import env from '../config/env.js';
import Usuario from '../models/Usuario.js';
import Alumno from '../models/Alumno.js';
import { ApiError, errores } from '../utils/ApiError.js';
import { MENSAJES as M } from '../constants/mensajes.js';
import { REGEX, VERIFICACION } from '../constants/catalogos.js';
import { firmarToken } from '../middleware/auth.js';
import { enviarCodigo } from '../utils/correo.js';
import {
  asignarCodigo,
  correoInstitucional,
  limpiarCodigo,
  segundosParaReenvio,
} from '../utils/verificacion.js';

const CAMPOS_PRIVADOS = '+password +codigoVerificacion +codigoExpira +codigoEnviadoEn +codigoIntentos';

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

function validarNumeroControl(numeroControl, detalles) {
  if (!numeroControl) detalles.numeroControl = M.campos.requerido;
  else if (!REGEX.numeroControl.test(numeroControl)) detalles.numeroControl = M.campos.numeroControlInvalido;
}

async function mandarCodigo(usuario, codigo) {
  try {
    await enviarCodigo({ para: usuario.correo, nombre: usuario.nombre, codigo });
  } catch (error) {
    console.error('[correo] No se pudo enviar el código:', error.message);
    throw new ApiError(502, M.correoNoEnviado, { codigo: 'CORREO_NO_ENVIADO' });
  }
}

function esperaReenvio(segundos) {
  return new ApiError(429, M.esperaReenvio(segundos), {
    codigo: 'ESPERA_REENVIO',
    detalles: { segundos },
  });
}

// POST /api/auth/registro  { numeroControl, password }
export async function registro(req, res) {
  const numeroControl = texto(req.body?.numeroControl);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const detalles = {};
  validarNumeroControl(numeroControl, detalles);
  if (!password) detalles.password = M.campos.requerido;
  else if (!REGEX.password.test(password)) detalles.password = M.campos.passwordDebil;
  if (Object.keys(detalles).length > 0) throw errores.validacion(detalles);

  const alumno = await Alumno.findOne({ numeroControl }).lean();
  if (!alumno) throw new ApiError(404, M.noEnPadron, { codigo: 'NO_EN_PADRON' });

  let usuario = await Usuario.findOne({ numeroControl }).select(CAMPOS_PRIVADOS);
  if (usuario?.verificado) throw new ApiError(409, M.yaRegistrado, { codigo: 'YA_REGISTRADO' });

  // Cuenta sin verificar: se permite registrarse de nuevo (nueva contraseña + nuevo código).
  if (usuario) {
    const espera = segundosParaReenvio(usuario);
    if (espera > 0) throw esperaReenvio(espera);
    usuario.password = password;
  } else {
    usuario = new Usuario({
      numeroControl,
      nombre: alumno.nombre,
      correo: correoInstitucional(numeroControl),
      password,
      rol: 'usuario',
      verificado: false,
    });
  }

  const codigo = await asignarCodigo(usuario);
  await usuario.save();
  await mandarCodigo(usuario, codigo);

  res.status(201).json({
    mensaje: M.registroOk,
    numeroControl: usuario.numeroControl,
    nombre: usuario.nombre,
    correo: usuario.correo,
    ...(env.esTest && { codigoPrueba: codigo }),
  });
}

// POST /api/auth/verificar  { numeroControl, codigo }
export async function verificar(req, res) {
  const numeroControl = texto(req.body?.numeroControl);
  const codigo = texto(req.body?.codigo);

  const detalles = {};
  validarNumeroControl(numeroControl, detalles);
  if (!codigo) detalles.codigo = M.campos.requerido;
  else if (!REGEX.codigo.test(codigo)) detalles.codigo = M.campos.codigoInvalido;
  if (Object.keys(detalles).length > 0) throw errores.validacion(detalles);

  const usuario = await Usuario.findOne({ numeroControl }).select(CAMPOS_PRIVADOS);
  if (!usuario) throw new ApiError(404, M.usuarioNoEncontrado, { codigo: 'USUARIO_NO_ENCONTRADO' });
  if (usuario.verificado) throw new ApiError(409, M.yaVerificado, { codigo: 'YA_VERIFICADO' });

  if (!usuario.codigoVerificacion || !usuario.codigoExpira || usuario.codigoExpira < new Date()) {
    throw new ApiError(400, M.codigoVencido, { codigo: 'CODIGO_VENCIDO' });
  }
  if (usuario.codigoIntentos >= VERIFICACION.intentosMaximos) {
    throw new ApiError(429, M.intentosAgotados, { codigo: 'INTENTOS_AGOTADOS' });
  }

  const coincide = await bcrypt.compare(codigo, usuario.codigoVerificacion);
  if (!coincide) {
    usuario.codigoIntentos += 1;
    await usuario.save();
    throw new ApiError(400, M.codigoIncorrecto, {
      codigo: 'CODIGO_INCORRECTO',
      detalles: { intentosRestantes: Math.max(0, VERIFICACION.intentosMaximos - usuario.codigoIntentos) },
    });
  }

  usuario.verificado = true;
  limpiarCodigo(usuario);
  await usuario.save();

  res.json({ mensaje: M.verificacionOk });
}

// POST /api/auth/reenviar-codigo  { numeroControl }
export async function reenviarCodigo(req, res) {
  const numeroControl = texto(req.body?.numeroControl);
  const detalles = {};
  validarNumeroControl(numeroControl, detalles);
  if (Object.keys(detalles).length > 0) throw errores.validacion(detalles);

  const usuario = await Usuario.findOne({ numeroControl }).select(CAMPOS_PRIVADOS);
  if (!usuario) throw new ApiError(404, M.usuarioNoEncontrado, { codigo: 'USUARIO_NO_ENCONTRADO' });
  if (usuario.verificado) throw new ApiError(409, M.yaVerificado, { codigo: 'YA_VERIFICADO' });

  const espera = segundosParaReenvio(usuario);
  if (espera > 0) throw esperaReenvio(espera);

  const codigo = await asignarCodigo(usuario);
  await usuario.save();
  await mandarCodigo(usuario, codigo);

  res.json({ mensaje: M.reenvioOk, correo: usuario.correo, ...(env.esTest && { codigoPrueba: codigo }) });
}

// POST /api/auth/login  { numeroControl, password }  (alumno o ADMIN01)
export async function login(req, res) {
  const numeroControl = texto(req.body?.numeroControl).toUpperCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const detalles = {};
  if (!numeroControl) detalles.numeroControl = M.campos.requerido;
  if (!password) detalles.password = M.campos.requerido;
  if (Object.keys(detalles).length > 0) throw errores.validacion(detalles);

  const usuario = await Usuario.findOne({ numeroControl }).select('+password');
  if (!usuario || !(await usuario.compararPassword(password))) {
    throw new ApiError(401, M.credencialesInvalidas, { codigo: 'CREDENCIALES_INVALIDAS' });
  }
  if (!usuario.verificado) throw new ApiError(403, M.noVerificado, { codigo: 'NO_VERIFICADO' });

  res.json({ token: firmarToken(usuario), usuario: usuario.perfil() });
}
