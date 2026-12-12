import es from './es.json';

// Todos los textos visibles de la plataforma.
export const L = es;

// Reemplaza variables con llaves: fmt('Hola, {nombre}', { nombre: 'Ana' }) → 'Hola, Ana'.
export function fmt(texto, variables = {}) {
  return String(texto ?? '').replace(/\{(\w+)\}/g, (completo, clave) =>
    variables[clave] !== undefined && variables[clave] !== null ? String(variables[clave]) : completo
  );
}

// Texto bonito de un valor de catálogo: etiqueta('lugar', 'centro_computo') → 'Centro de Cómputo'.
export function etiqueta(catalogo, valor) {
  return L.catalogos[catalogo]?.[valor] ?? valor;
}

// Opciones para un <select>: [{ valor, texto }].
export function opciones(catalogo) {
  return Object.entries(L.catalogos[catalogo]).map(([valor, texto]) => ({ valor, texto }));
}
