import { useEffect, useMemo, useState } from 'react';
import { TemaContext } from './contextos.js';
import { CLAVES } from '../config.js';

function temaInicial() {
  try {
    const guardado = localStorage.getItem(CLAVES.tema);
    if (guardado === 'claro' || guardado === 'oscuro') return guardado;
  } catch {
    /* sin localStorage */
  }
  // El tema base es claro (blanco); el oscuro solo si el usuario lo elige con el botón.
  return 'claro';
}

export default function TemaProvider({ children }) {
  const [tema, setTema] = useState(temaInicial);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'oscuro');
    try {
      localStorage.setItem(CLAVES.tema, tema);
    } catch {
      /* sin localStorage */
    }
  }, [tema]);

  const valor = useMemo(
    () => ({ tema, oscuro: tema === 'oscuro', alternar: () => setTema((t) => (t === 'oscuro' ? 'claro' : 'oscuro')) }),
    [tema]
  );

  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>;
}
