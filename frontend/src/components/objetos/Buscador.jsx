import { useEffect, useEffectEvent, useState } from 'react';
import { Search, X } from 'lucide-react';
import { BUSQUEDA_MAXIMA } from '../../config.js';
import { L } from '../../labels';

const ESPERA_MS = 350;

// Barra de búsqueda: busca sola al dejar de escribir (o con Enter). "valor" es el ?q= de la URL.
export default function Buscador({ valor, onBuscar }) {
  const [texto, setTexto] = useState(valor);

  // Si la URL cambia por fuera (Limpiar filtros, atrás/adelante), el campo se sincroniza.
  const [valorAnterior, setValorAnterior] = useState(valor);
  if (valor !== valorAnterior) {
    setValorAnterior(valor);
    setTexto(valor);
  }

  const buscar = useEffectEvent((t) => onBuscar(t));

  useEffect(() => {
    const limpio = texto.trim();
    if (limpio === valor) return undefined;
    const id = setTimeout(() => buscar(limpio), ESPERA_MS);
    return () => clearTimeout(id);
  }, [texto, valor]);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (texto.trim() !== valor) onBuscar(texto.trim());
      }}
      className="relative"
    >
      <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-azul-700 dark:text-dorado-300" aria-hidden />
      <input
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        maxLength={BUSQUEDA_MAXIMA}
        placeholder={L.filtros.buscarPlaceholder}
        aria-label={L.filtros.buscar}
        enterKeyHint="search"
        className="campo py-3.5 pr-12 pl-12 text-base [&::-webkit-search-cancel-button]:hidden"
      />
      {texto && (
        <button
          type="button"
          onClick={() => {
            setTexto('');
            onBuscar('');
          }}
          className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-azul-900 dark:hover:bg-azul-800 dark:hover:text-dorado-300"
          aria-label={L.filtros.borrarBusqueda}
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </form>
  );
}
