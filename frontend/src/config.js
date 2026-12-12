// Configuración de la app (no son textos visibles: esos viven en labels/es.json).

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

export const CORREO_DOMINIO = 'correo.itlalaguna.edu.mx';
export const correoInstitucional = (numeroControl) => `alu.${numeroControl}@${CORREO_DOMINIO}`;

export const BUSQUEDA_MAXIMA = 80;

export const TAMANOS_PAGINA = [6, 12, 24];
export const TAMANO_PAGINA_DEFECTO = 12;
export const SEGUNDOS_REENVIO = 60;

export const CLAVES = {
  sesion: 'donde-esta:sesion',
  tema: 'donde-esta:tema',
  registro: 'donde-esta:registro',
};
