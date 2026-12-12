export default function SkeletonCard() {
  return (
    <div className="tarjeta overflow-hidden" aria-hidden>
      <div className="aspect-[16/10] w-full animate-pulse bg-slate-200 dark:bg-azul-800" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-azul-800" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200 dark:bg-azul-800" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-azul-800" />
        <div className="h-3 w-2/5 animate-pulse rounded bg-slate-200 dark:bg-azul-800" />
      </div>
    </div>
  );
}
