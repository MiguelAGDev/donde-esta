import { etiqueta } from '../../labels';

const TIPO = {
  perdido: 'bg-rose-100 text-rose-800 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-200',
  encontrado: 'bg-emerald-100 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-200',
};

const ESTATUS = {
  activo: 'bg-azul-100 text-azul-800 ring-azul-600/20 dark:bg-azul-500/20 dark:text-azul-100',
  reclamado: 'bg-dorado-100 text-dorado-800 ring-dorado-600/30 dark:bg-dorado-500/20 dark:text-dorado-200',
  cerrado: 'bg-slate-200 text-slate-700 ring-slate-500/20 dark:bg-slate-500/20 dark:text-slate-300',
};

const base = 'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset';

// "solido": sobre una foto, sin variantes oscuras translúcidas para que siempre se lea.
const SOLIDO = 'shadow-sm ring-0 dark:shadow-black/30';
const SOLIDO_TIPO = { perdido: 'bg-rose-100 text-rose-800', encontrado: 'bg-emerald-100 text-emerald-800' };
const SOLIDO_ESTATUS = { activo: 'bg-azul-100 text-azul-800', reclamado: 'bg-dorado-200 text-dorado-900', cerrado: 'bg-slate-200 text-slate-700' };

export function BadgeTipo({ tipo, solido = false }) {
  const color = solido ? `${SOLIDO_TIPO[tipo] ?? ''} ${SOLIDO}` : TIPO[tipo] ?? '';
  return <span className={`${base} ${color}`}>{etiqueta('tipo', tipo)}</span>;
}

export function BadgeEstatus({ estatus, solido = false }) {
  const color = solido ? `${SOLIDO_ESTATUS[estatus] ?? ''} ${SOLIDO}` : ESTATUS[estatus] ?? '';
  return <span className={`${base} ${color}`}>{etiqueta('estatus', estatus)}</span>;
}
