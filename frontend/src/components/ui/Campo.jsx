import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff } from 'lucide-react';
import { L, fmt } from '../../labels';

// Envoltorio de campo: etiqueta, ayuda, contador y error animado.
export function Campo({ etiqueta, ayuda, error, opcional, contador, children, id }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="etiqueta">
          {etiqueta}
          {opcional && <span className="ml-1 font-normal text-slate-400">{L.comun.opcional}</span>}
        </label>
        {contador && (
          <span className={`text-xs ${contador.actual > contador.max ? 'text-rose-600' : 'text-slate-400'}`}>
            {fmt(L.formulario.contadorCaracteres, contador)}
          </span>
        )}
      </div>
      {children}
      <AnimatePresence initial={false} mode="wait">
        {error ? (
          <motion.p
            key="error"
            id={`${id}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {error}
          </motion.p>
        ) : (
          ayuda && (
            <p key="ayuda" id={`${id}-ayuda`} className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {ayuda}
            </p>
          )
        )}
      </AnimatePresence>
    </div>
  );
}

function propsAccesibles(id, error, ayuda) {
  return {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined,
  };
}

export function Entrada({ etiqueta, ayuda, error, opcional, contador, className = '', ...props }) {
  const id = useId();
  return (
    <Campo id={id} etiqueta={etiqueta} ayuda={ayuda} error={error} opcional={opcional} contador={contador}>
      <input {...propsAccesibles(id, error, ayuda)} className={`campo ${error ? 'campo-error' : ''} ${className}`} {...props} />
    </Campo>
  );
}

export function EntradaPassword({ etiqueta, ayuda, error, ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <Campo id={id} etiqueta={etiqueta} ayuda={ayuda} error={error}>
      <div className="relative">
        <input
          {...propsAccesibles(id, error, ayuda)}
          type={visible ? 'text' : 'password'}
          className={`campo pr-11 ${error ? 'campo-error' : ''}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 transition hover:text-azul-800 dark:hover:text-dorado-300"
          aria-label={visible ? L.comun.ocultarPassword : L.comun.mostrarPassword}
        >
          {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        </button>
      </div>
    </Campo>
  );
}

export function Seleccion({ etiqueta, ayuda, error, opciones, placeholder, ...props }) {
  const id = useId();
  return (
    <Campo id={id} etiqueta={etiqueta} ayuda={ayuda} error={error}>
      <select {...propsAccesibles(id, error, ayuda)} className={`campo ${error ? 'campo-error' : ''}`} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {opciones.map(({ valor, texto }) => (
          <option key={valor} value={valor}>
            {texto}
          </option>
        ))}
      </select>
    </Campo>
  );
}

export function AreaTexto({ etiqueta, ayuda, error, contador, ...props }) {
  const id = useId();
  return (
    <Campo id={id} etiqueta={etiqueta} ayuda={ayuda} error={error} contador={contador}>
      <textarea {...propsAccesibles(id, error, ayuda)} rows={4} className={`campo resize-y ${error ? 'campo-error' : ''}`} {...props} />
    </Campo>
  );
}
