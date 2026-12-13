// Todas las llamadas a la API pasan por aquí. Ningún componente usa fetch directo.
import { API_URL, CLAVES } from '../config.js';

export const EVENTO_SESION_EXPIRADA = 'donde-esta:sesion-expirada';

export class ApiError extends Error {
  constructor({ status, codigo, mensaje, detalles }) {
    super(mensaje || codigo || `HTTP ${status}`);
    this.name = 'ApiError';
    this.status = status; // 0 = sin conexión
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

function tokenGuardado() {
  try {
    return JSON.parse(localStorage.getItem(CLAVES.sesion))?.token ?? null;
  } catch {
    return null;
  }
}

async function solicitud(metodo, ruta, { body, query } = {}) {
  const url = new URL(`${API_URL}${ruta}`, window.location.origin);
  for (const [clave, valor] of Object.entries(query ?? {})) {
    if (valor !== undefined && valor !== null && valor !== '') url.searchParams.set(clave, valor);
  }

  const headers = { Accept: 'application/json' };
  const token = tokenGuardado();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let respuesta;
  try {
    respuesta = await fetch(url, {
      method: metodo,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError({ status: 0, codigo: 'RED' });
  }

  const texto = await respuesta.text();
  let datos = null;
  if (texto) {
    try {
      datos = JSON.parse(texto);
    } catch {
      datos = null;
    }
  }

  if (!respuesta.ok) {
    const error = new ApiError({
      status: respuesta.status,
      codigo: datos?.codigo,
      mensaje: datos?.error,
      detalles: datos?.detalles,
    });
    // Token vencido o inválido en una ruta protegida → AuthProvider cierra la sesión.
    if (respuesta.status === 401 && token && ['TOKEN_EXPIRADO', 'TOKEN_INVALIDO'].includes(error.codigo)) {
      window.dispatchEvent(new CustomEvent(EVENTO_SESION_EXPIRADA));
    }
    throw error;
  }

  return datos;
}

const ruta = (id) => `/objetos/${encodeURIComponent(id)}`;

export const api = {
  health: () => solicitud('GET', '/health'),

  auth: {
    login: (numeroControl, password) => solicitud('POST', '/auth/login', { body: { numeroControl, password } }),
    registro: (numeroControl, password) => solicitud('POST', '/auth/registro', { body: { numeroControl, password } }),
    verificar: (numeroControl, codigo) => solicitud('POST', '/auth/verificar', { body: { numeroControl, codigo } }),
    reenviarCodigo: (numeroControl) => solicitud('POST', '/auth/reenviar-codigo', { body: { numeroControl } }),
  },

  objetos: {
    listar: (filtros) => solicitud('GET', '/objetos', { query: filtros }),
    mios: (paginacion) => solicitud('GET', '/objetos/mios', { query: paginacion }),
    obtener: (id) => solicitud('GET', ruta(id)),
    crear: (datos) => solicitud('POST', '/objetos', { body: datos }),
    actualizar: (id, datos) => solicitud('PUT', ruta(id), { body: datos }),
    reclamar: (id, datos = {}) => solicitud('PATCH', `${ruta(id)}/reclamar`, { body: datos }),
    cerrar: (id) => solicitud('PATCH', `${ruta(id)}/cerrar`),
    eliminar: (id) => solicitud('DELETE', ruta(id)),
  },
};
