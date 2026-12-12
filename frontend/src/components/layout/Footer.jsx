import { L, fmt } from '../../labels';

export default function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-dorado-500 bg-slate-50 text-slate-600 dark:bg-azul-950 dark:text-azul-100">
      <div className="contenedor flex flex-col items-center justify-between gap-2 py-6 text-center text-xs sm:flex-row sm:text-left">
        <p className="font-semibold text-azul-900 dark:text-dorado-300">{L.footer.aviso}</p>
        <p>{L.footer.materia}</p>
        <p>{fmt(L.footer.derechos, { anio: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
