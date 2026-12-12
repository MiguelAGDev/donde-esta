// Datos del registro en curso (para la pantalla Verificar). Viven en sessionStorage.
import { CLAVES } from '../config.js';

export function leerRegistro() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVES.registro)) ?? null;
  } catch {
    return null;
  }
}

export function guardarRegistro(datos) {
  sessionStorage.setItem(CLAVES.registro, JSON.stringify(datos));
}

export function borrarRegistro() {
  sessionStorage.removeItem(CLAVES.registro);
}
