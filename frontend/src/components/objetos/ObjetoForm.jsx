import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ImageOff, LoaderCircle, PackageOpen, PackageSearch } from 'lucide-react';
import { AreaTexto, Entrada, Seleccion } from '../ui/Campo.jsx';
import { useToast } from '../../hooks/useToast.js';
import { LIMITES, REGEX, validarObjeto } from '../../utils/validaciones.js';
import { aIso, hoyLocal } from '../../utils/fechas.js';
import { erroresDeCampos, mensajeError } from '../../utils/errores.js';
import { L, opciones } from '../../labels';

const F = L.formulario;
const C = F.campos;

const OBJETO_VACIO = {
  tipo: 'perdido',
  nombre: '',
  descripcion: '',
  categoria: '',
  lugar: '',
  fecha: '',
  imagenUrl: '',
  telefonoContacto: '',
};

const ICONO_TIPO = { perdido: PackageSearch, encontrado: PackageOpen };

function SelectorTipo({ valor, onCambiar }) {
  return (
    <fieldset>
      <legend className="etiqueta">{C.tipo.label}</legend>
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5 dark:bg-azul-950/60">
        {Object.entries(C.tipo.opciones).map(([tipo, texto]) => {
          const Icono = ICONO_TIPO[tipo];
          const activo = valor === tipo;
          return (
            <label
              key={tipo}
              className={`relative flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-dorado-400 ${
                activo ? 'text-white' : 'text-slate-600 hover:text-azul-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <input type="radio" name="tipo" value={tipo} checked={activo} onChange={() => onCambiar(tipo)} className="sr-only" />
              {activo && (
                <motion.span
                  layoutId="tipo-activo"
                  className="absolute inset-0 rounded-xl bg-azul-900 shadow-md ring-1 ring-dorado-500/60 dark:bg-azul-700"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <Icono className="relative size-5" aria-hidden />
              <span className="relative">{texto}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function VistaPrevia({ url }) {
  const [fallo, setFallo] = useState(false);
  return (
    <div className="mt-3">
      <p className="etiqueta">{F.vistaPrevia}</p>
      {fallo ? (
        <div className="flex aspect-[16/10] w-full max-w-sm items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-azul-700 dark:text-slate-400">
          <ImageOff className="size-5" aria-hidden />
          {F.imagenNoCarga}
        </div>
      ) : (
        <img src={url} alt={F.vistaPrevia} onError={() => setFallo(true)} className="aspect-[16/10] w-full max-w-sm rounded-xl object-cover ring-1 ring-slate-200 dark:ring-azul-800" />
      )}
    </div>
  );
}

// Formulario compartido de Alta y Edición. "onEnviar" recibe los datos listos para la API.
export default function ObjetoForm({ inicial = OBJETO_VACIO, conEstatus = false, textoBoton, onEnviar, onCancelar }) {
  const toast = useToast();
  const [datos, setDatos] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const formulario = useRef(null);

  // Lleva al usuario al primer campo con error (el formulario es largo en móvil).
  const enfocarPrimerError = () =>
    requestAnimationFrame(() => {
      const campo = formulario.current?.querySelector('[aria-invalid="true"]');
      campo?.focus({ preventScroll: true });
      campo?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

  const cambiar = (campo, valor) => {
    setDatos((d) => ({ ...d, [campo]: valor }));
    if (errores[campo]) setErrores(({ [campo]: _, ...resto }) => resto);
  };
  const enlazar = (campo) => ({ value: datos[campo], onChange: (e) => cambiar(campo, e.target.value), error: errores[campo] });

  async function enviar(e) {
    e.preventDefault();
    const encontrados = validarObjeto(datos, { conEstatus });
    if (Object.keys(encontrados).length) {
      setErrores(encontrados);
      toast.error(L.validacion.revisaCampos);
      enfocarPrimerError();
      return;
    }

    const cuerpo = {
      tipo: datos.tipo,
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion.trim(),
      categoria: datos.categoria,
      lugar: datos.lugar,
      fecha: aIso(datos.fecha),
      imagenUrl: datos.imagenUrl.trim(),
      telefonoContacto: datos.telefonoContacto.trim(),
      ...(conEstatus && { estatus: datos.estatus }),
    };

    setEnviando(true);
    try {
      await onEnviar(cuerpo);
    } catch (error) {
      setErrores(erroresDeCampos(error));
      toast.error(mensajeError(error));
      setEnviando(false);
      enfocarPrimerError();
    }
  }

  const url = datos.imagenUrl.trim();
  const urlValida = REGEX.url.test(url);

  return (
    <form ref={formulario} onSubmit={enviar} noValidate className="tarjeta space-y-5 p-5 sm:p-8">
      <SelectorTipo valor={datos.tipo} onCambiar={(tipo) => cambiar('tipo', tipo)} />

      <Entrada
        etiqueta={C.nombre.label}
        placeholder={C.nombre.placeholder}
        maxLength={LIMITES.nombre.max}
        contador={{ actual: datos.nombre.length, max: LIMITES.nombre.max }}
        {...enlazar('nombre')}
      />

      <AreaTexto
        etiqueta={C.descripcion.label}
        placeholder={C.descripcion.placeholder}
        ayuda={C.descripcion.ayuda}
        maxLength={LIMITES.descripcion.max}
        contador={{ actual: datos.descripcion.length, max: LIMITES.descripcion.max }}
        {...enlazar('descripcion')}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Seleccion etiqueta={C.categoria.label} placeholder={L.comun.seleccionar} opciones={opciones('categoria')} {...enlazar('categoria')} />
        <Seleccion etiqueta={C.lugar.label} ayuda={C.lugar.ayuda} placeholder={L.comun.seleccionar} opciones={opciones('lugar')} {...enlazar('lugar')} />
        <Entrada
          type="date"
          etiqueta={C.fecha.label}
          ayuda={datos.tipo === 'perdido' ? C.fecha.ayudaPerdido : C.fecha.ayudaEncontrado}
          max={hoyLocal()}
          {...enlazar('fecha')}
        />
        <Entrada
          type="tel"
          inputMode="numeric"
          etiqueta={C.telefonoContacto.label}
          placeholder={C.telefonoContacto.placeholder}
          ayuda={C.telefonoContacto.ayuda}
          opcional
          maxLength={10}
          {...enlazar('telefonoContacto')}
        />
        {conEstatus && <Seleccion etiqueta={C.estatus.label} opciones={opciones('estatus')} {...enlazar('estatus')} />}
      </div>

      <div>
        <Entrada
          type="url"
          etiqueta={C.imagenUrl.label}
          placeholder={C.imagenUrl.placeholder}
          ayuda={C.imagenUrl.ayuda}
          opcional
          maxLength={LIMITES.imagenUrl.max}
          {...enlazar('imagenUrl')}
        />
        {urlValida && <VistaPrevia key={url} url={url} />}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end dark:border-azul-800">
        <button type="button" className="btn-secundario" onClick={onCancelar} disabled={enviando}>
          {L.comun.cancelar}
        </button>
        <button type="submit" className="btn-dorado" disabled={enviando}>
          {enviando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
          {enviando ? L.comun.guardando : textoBoton}
        </button>
      </div>
    </form>
  );
}
