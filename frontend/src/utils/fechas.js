const dos = (n) => String(n).padStart(2, '0');

// "YYYY-MM-DD" de hoy en la zona horaria del navegador.
export function hoyLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

// "YYYY-MM-DD" (input date) → ISO a medianoche local. Así el día no se recorre al mostrarlo
// y "hoy" nunca queda en el futuro para la validación del servidor.
export function aIso(fechaInput) {
  return new Date(`${fechaInput}T00:00:00`).toISOString();
}

// ISO → "YYYY-MM-DD" local para un input date.
export function aInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

const formato = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });

export function formatearFecha(iso) {
  return iso ? formato.format(new Date(iso)) : '';
}
