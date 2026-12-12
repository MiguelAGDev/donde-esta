import { useEffect } from 'react';
import { L, fmt } from '../labels';

// Título de la pestaña: "{pagina} · ¿Dónde está?" (o solo el nombre de la app).
export function useTitulo(pagina) {
  useEffect(() => {
    document.title = pagina ? fmt(L.app.tituloPestana, { pagina }) : L.app.nombre;
  }, [pagina]);
}
