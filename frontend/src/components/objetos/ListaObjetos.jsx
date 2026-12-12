import { motion } from 'motion/react';
import ObjetoCard from './ObjetoCard.jsx';
import SkeletonCard from './SkeletonCard.jsx';
import { EstadoError } from '../ui/Estados.jsx';
import { mensajeError } from '../../utils/errores.js';
import { L } from '../../labels';

const contenedor = { oculto: {}, visible: { transition: { staggerChildren: 0.06 } } };

// Grid de tarjetas con estados de carga (skeletons), error y vacío.
export default function ListaObjetos({ cargando, error, objetos, esqueletos = 6, errorTitulo, onReintentar, vacio }) {
  if (cargando) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-busy="true" aria-label={L.accesibilidad.cargandoContenido}>
        {Array.from({ length: esqueletos }, (_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (error) return <EstadoError titulo={errorTitulo} texto={mensajeError(error)} onReintentar={onReintentar} />;

  if (!objetos?.length) return vacio;

  return (
    <motion.div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" variants={contenedor} initial="oculto" animate="visible">
      {objetos.map((objeto) => (
        <ObjetoCard key={objeto._id} objeto={objeto} />
      ))}
    </motion.div>
  );
}
