// Claves que se guardan en Mongo. El texto que ve el usuario sale de
// frontend/src/labels/es.json → catalogos.* (deben coincidir).

export const TIPOS = ['perdido', 'encontrado'];

export const ESTATUS = ['activo', 'reclamado', 'cerrado'];

export const ESTATUS_VISIBLES_POR_DEFECTO = ['activo', 'reclamado'];

export const CATEGORIAS = [
  'electronica',
  'credencial_documentos',
  'llaves',
  'ropa_accesorios',
  'utiles_escolares',
  'termos_botellas',
  'mochilas_bolsas',
  'otro',
];

export const LUGARES = [
  'biblioteca',
  'cafeteria',
  'centro_computo',
  'laboratorios',
  'canchas_gimnasio',
  'auditorio',
  'estacionamiento',
  'edificios_aulas',
  'oficinas_administrativas',
  'otro',
];

export const ROLES = ['usuario', 'admin'];

export const REGEX = {
  numeroControl: /^\d{2}13\d{4}$/,
  telefono: /^\d{10}$/,
  // Foto: enlace https://… o una foto servida por la propia app (/fotos/archivo.jpg).
  url: /^(https?:\/\/[^\s]+|\/fotos\/[\w-]+\.(jpe?g|png|webp))$/i,
  password: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
  codigo: /^\d{6}$/,
  objectId: /^[a-f\d]{24}$/i,
};

export const VERIFICACION = {
  minutosVigencia: 15,
  segundosEntreEnvios: 60,
  intentosMaximos: 5,
};

// Búsqueda por texto (?q=) en nombre y descripción.
export const BUSQUEDA = {
  longitudMaxima: 80,
};

export const PAGINACION = {
  limitePorDefecto: 12,
  limiteMaximo: 50,
};
