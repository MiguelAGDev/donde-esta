import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TAMANOS_PAGINA } from '../../config.js';
import { L, fmt } from '../../labels';

export default function Paginacion({ page, pages, total, limit, onPagina, onLimite }) {
  if (!total) return null;
  const desde = (page - 1) * limit + 1;
  const hasta = Math.min(page * limit, total);

  return (
    <nav className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row" aria-label={fmt(L.paginacion.pagina, { page, pages })}>
      <p className="text-sm text-slate-600 dark:text-slate-300">{fmt(L.paginacion.mostrando, { desde, hasta, total })}</p>

      <div className="flex items-center gap-2">
        <button type="button" className="btn-secundario px-3" onClick={() => onPagina(page - 1)} disabled={page <= 1}>
          <ChevronLeft className="size-4" aria-hidden />
          <span className="hidden sm:inline">{L.paginacion.anterior}</span>
        </button>
        <span className="min-w-28 text-center text-sm font-semibold text-azul-900 dark:text-dorado-200">
          {fmt(L.paginacion.pagina, { page, pages })}
        </span>
        <button type="button" className="btn-secundario px-3" onClick={() => onPagina(page + 1)} disabled={page >= pages}>
          <span className="hidden sm:inline">{L.paginacion.siguiente}</span>
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
        {L.paginacion.porPagina}
        <select className="campo w-auto py-1.5" value={limit} onChange={(e) => onLimite(Number(e.target.value))}>
          {TAMANOS_PAGINA.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
    </nav>
  );
}
