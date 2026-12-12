import { useState } from 'react';
import { ICONO_CATEGORIA } from '../../utils/iconos.js';
import { L, fmt } from '../../labels';

// Foto del objeto o, si no hay (o no carga), el ícono de su categoría sobre degradado azul.
export default function ImagenObjeto({ objeto, className = '', grande = false }) {
  const [fallo, setFallo] = useState(false);
  const Icono = ICONO_CATEGORIA[objeto.categoria] ?? ICONO_CATEGORIA.otro;

  if (objeto.imagenUrl && !fallo) {
    return (
      <img
        src={objeto.imagenUrl}
        alt={fmt(L.accesibilidad.fotoDe, { nombre: objeto.nombre })}
        onError={() => setFallo(true)}
        loading="lazy"
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-azul-50 via-azul-100 to-azul-50 dark:from-azul-800 dark:via-azul-900 dark:to-azul-950 ${className}`}
      aria-hidden
    >
      <div className="absolute -right-6 -bottom-6 size-28 rounded-full bg-dorado-500/15 dark:bg-dorado-500/10" />
      <div className="absolute -top-8 -left-8 size-24 rounded-full bg-white/60 dark:bg-white/5" />
      <Icono className={`relative text-azul-700 dark:text-dorado-400 ${grande ? 'size-20' : 'size-12'}`} strokeWidth={1.5} />
    </div>
  );
}
