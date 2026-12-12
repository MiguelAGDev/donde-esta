import { TAMANOS_PAGINA, TAMANO_PAGINA_DEFECTO } from '../config.js';

// Página y tamaño de página desde los query params (?page=&limit=), con valores seguros.
export function leerPaginacion(params) {
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1);
  const limite = Number.parseInt(params.get('limit'), 10);
  const limit = TAMANOS_PAGINA.includes(limite) ? limite : TAMANO_PAGINA_DEFECTO;
  return { page, limit };
}

// Copia de los query params con los cambios aplicados ("" o undefined borra la clave).
export function conCambios(params, cambios) {
  const siguiente = new URLSearchParams(params);
  for (const [clave, valor] of Object.entries(cambios)) {
    if (valor === '' || valor === undefined || valor === null) siguiente.delete(clave);
    else siguiente.set(clave, String(valor));
  }
  return siguiente;
}
