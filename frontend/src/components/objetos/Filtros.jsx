import { FilterX, ListFilter } from 'lucide-react';
import { Seleccion } from '../ui/Campo.jsx';
import Buscador from './Buscador.jsx';
import { L, opciones } from '../../labels';

// Filtros del listado. "valores" y "onCambiar" vienen de los query params de la URL.
export default function Filtros({ valores, onCambiar, onLimpiar }) {
  const hayFiltros = Boolean(valores.q || valores.tipo || valores.estatus || valores.categoria);

  return (
    <section className="tarjeta p-4 sm:p-5" aria-label={L.filtros.titulo}>
      <Buscador valor={valores.q ?? ''} onBuscar={(q) => onCambiar('q', q)} />
      <div className="mt-4 mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold tracking-wide text-azul-900 uppercase dark:text-dorado-300">
          <ListFilter className="size-4" aria-hidden />
          {L.filtros.titulo}
        </h2>
        {hayFiltros && (
          <button type="button" onClick={onLimpiar} className="btn-fantasma px-2 py-1 text-xs">
            <FilterX className="size-4" aria-hidden />
            {L.filtros.limpiar}
          </button>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Seleccion
          etiqueta={L.filtros.tipo}
          value={valores.tipo}
          onChange={(e) => onCambiar('tipo', e.target.value)}
          placeholder={L.comun.todos}
          opciones={opciones('tipo')}
        />
        <Seleccion
          etiqueta={L.filtros.estatus}
          value={valores.estatus}
          onChange={(e) => onCambiar('estatus', e.target.value)}
          placeholder={L.filtros.estatusPorDefecto}
          opciones={opciones('estatus')}
        />
        <Seleccion
          etiqueta={L.filtros.categoria}
          value={valores.categoria}
          onChange={(e) => onCambiar('categoria', e.target.value)}
          placeholder={L.comun.todos}
          opciones={opciones('categoria')}
        />
      </div>
    </section>
  );
}
