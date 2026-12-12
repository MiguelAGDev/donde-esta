// Validación en cliente (mismas reglas que el backend). Devuelve { campo: mensaje }.
import { L, fmt } from '../labels';
import { hoyLocal } from './fechas.js';

const V = L.validacion;

export const REGEX = {
  numeroControl: /^\d{2}13\d{4}$/,
  telefono: /^\d{10}$/,
  // Foto: enlace https://… o una foto servida por la propia app (/fotos/archivo.jpg).
  url: /^(https?:\/\/[^\s]+|\/fotos\/[\w-]+\.(jpe?g|png|webp))$/i,
  password: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
  codigo: /^\d{6}$/,
};

export const LIMITES = {
  nombre: { min: 3, max: 80 },
  descripcion: { min: 10, max: 500 },
  imagenUrl: { max: 500 },
};

function longitud(valor, { min, max }) {
  const largo = valor.trim().length;
  if (min && largo < min) return fmt(V.minCaracteres, { min });
  if (max && largo > max) return fmt(V.maxCaracteres, { max });
  return null;
}

export function validarObjeto(datos, { conEstatus = false } = {}) {
  const errores = {};
  const requerido = (campo) => {
    if (!String(datos[campo] ?? '').trim()) errores[campo] = V.requerido;
    return !errores[campo];
  };

  if (requerido('nombre')) errores.nombre = longitud(datos.nombre, LIMITES.nombre) ?? undefined;
  if (requerido('descripcion')) errores.descripcion = longitud(datos.descripcion, LIMITES.descripcion) ?? undefined;

  for (const campo of ['tipo', 'categoria', 'lugar', ...(conEstatus ? ['estatus'] : [])]) {
    if (requerido(campo) && !(datos[campo] in L.catalogos[campo])) errores[campo] = V.opcionInvalida;
  }

  if (requerido('fecha')) {
    if (Number.isNaN(Date.parse(datos.fecha))) errores.fecha = V.fechaInvalida;
    else if (datos.fecha > hoyLocal()) errores.fecha = V.fechaFutura;
  }

  const url = datos.imagenUrl?.trim();
  if (url) {
    if (!REGEX.url.test(url)) errores.imagenUrl = V.urlInvalida;
    else if (url.length > LIMITES.imagenUrl.max) errores.imagenUrl = fmt(V.maxCaracteres, LIMITES.imagenUrl);
  }

  const telefono = datos.telefonoContacto?.trim();
  if (telefono && !REGEX.telefono.test(telefono)) errores.telefonoContacto = V.telefonoInvalido;

  return limpiar(errores);
}

export function validarLogin({ numeroControl, password }) {
  return limpiar({
    numeroControl: numeroControl.trim() ? undefined : V.requerido,
    password: password ? undefined : V.requerido,
  });
}

export function validarNumeroControl(numeroControl) {
  if (!numeroControl.trim()) return V.requerido;
  return REGEX.numeroControl.test(numeroControl.trim()) ? undefined : V.numeroControlInvalido;
}

export function validarRegistro({ numeroControl, password, confirmar }) {
  return limpiar({
    numeroControl: validarNumeroControl(numeroControl),
    password: !password ? V.requerido : REGEX.password.test(password) ? undefined : V.passwordDebil,
    confirmar: !confirmar ? V.requerido : confirmar === password ? undefined : V.passwordNoCoincide,
  });
}

export function validarVerificacion({ numeroControl, codigo }) {
  return limpiar({
    numeroControl: validarNumeroControl(numeroControl),
    codigo: !codigo ? V.requerido : REGEX.codigo.test(codigo) ? undefined : V.codigoInvalido,
  });
}

function limpiar(errores) {
  return Object.fromEntries(Object.entries(errores).filter(([, v]) => v));
}
