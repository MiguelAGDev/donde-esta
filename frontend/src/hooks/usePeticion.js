import { useCallback, useEffect, useEffectEvent, useState } from 'react';

// Ejecuta una petición cada vez que cambia "clave" y expone { datos, cargando, error, recargar, setDatos }.
// "cargando" se deriva (no se pone a mano) para evitar estados inconsistentes.
export function usePeticion(peticion, clave) {
  const [version, setVersion] = useState(0);
  const [estado, setEstado] = useState({ clave: null, datos: null, error: null });
  const claveActual = `${clave}#${version}`;

  const ejecutar = useEffectEvent(() => peticion());

  useEffect(() => {
    let vigente = true;
    ejecutar().then(
      (datos) => vigente && setEstado({ clave: claveActual, datos, error: null }),
      (error) => vigente && setEstado({ clave: claveActual, datos: null, error })
    );
    return () => {
      vigente = false;
    };
  }, [claveActual]);

  const cargando = estado.clave !== claveActual;
  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  const setDatos = useCallback(
    (actualizar) =>
      setEstado((e) => ({ ...e, datos: typeof actualizar === 'function' ? actualizar(e.datos) : actualizar })),
    []
  );

  return {
    datos: cargando ? null : estado.datos,
    error: cargando ? null : estado.error,
    cargando,
    recargar,
    setDatos,
  };
}
