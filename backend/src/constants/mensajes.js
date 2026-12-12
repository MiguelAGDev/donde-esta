// Mensajes que devuelve la API (campo "error"). El frontend muestra el texto
// de es.json según el "codigo"; estos mensajes sirven para Postman, logs y
// como respaldo si el frontend no conoce el código.

export const MENSAJES = {
  validacion: 'Revisa los campos marcados.',
  jsonInvalido: 'El cuerpo de la petición no es un JSON válido.',
  cuerpoMuyGrande: 'El cuerpo de la petición es demasiado grande.',
  rutaNoEncontrada: (metodo, url) => `Ruta no encontrada: ${metodo} ${url}`,
  idInvalido: 'El ID no es válido.',
  objetoNoEncontrado: 'El objeto no existe.',
  yaExiste: 'Ese registro ya existe.',
  errorInterno: 'Error interno del servidor.',

  sinSesion: 'Necesitas iniciar sesión.',
  tokenInvalido: 'Sesión inválida. Inicia sesión de nuevo.',
  tokenExpirado: 'Tu sesión expiró. Inicia sesión de nuevo.',
  soloAdmin: 'Solo el admin puede hacer esto.',

  credencialesInvalidas: 'Número de control o contraseña incorrectos.',
  noVerificado: 'Verifica tu correo antes de entrar.',
  noEnPadron: 'Ese número de control no está en el padrón del Tec.',
  yaRegistrado: 'Ese número de control ya tiene cuenta.',
  yaVerificado: 'Esta cuenta ya está verificada. Inicia sesión.',
  usuarioNoEncontrado: 'No hay una cuenta con ese número de control.',
  codigoIncorrecto: 'Código incorrecto.',
  codigoVencido: 'El código venció. Pide uno nuevo.',
  intentosAgotados: 'Demasiados intentos. Pide un código nuevo.',
  esperaReenvio: (segundos) => `Espera ${segundos} s para pedir otro código.`,
  correoNoEnviado: 'No pudimos enviar el correo. Inténtalo más tarde.',

  reclamoPropio: 'No puedes reclamar tu propio reporte.',
  noReclamable: 'Este objeto ya no está disponible para reclamar.',
  noCerrable: 'Este caso ya está cerrado.',

  registroOk: 'Cuenta creada. Te enviamos un código a tu correo institucional.',
  verificacionOk: 'Cuenta verificada. Ya puedes iniciar sesión.',
  reenvioOk: 'Te enviamos un código nuevo.',
  eliminadoOk: 'Reporte eliminado.',

  campos: {
    requerido: 'Este campo es obligatorio.',
    minimo: 'Debe tener al menos {MINLENGTH} caracteres.',
    maximo: 'Debe tener máximo {MAXLENGTH} caracteres.',
    opcionInvalida: 'Selecciona una opción válida.',
    fechaInvalida: 'Escribe una fecha válida.',
    fechaFutura: 'La fecha no puede ser futura.',
    urlInvalida: 'Escribe una URL válida (https://…).',
    telefonoInvalido: 'El teléfono debe tener 10 dígitos.',
    numeroControlInvalido: 'El número de control tiene 8 dígitos (ej. 21130456).',
    passwordDebil: 'Mínimo 8 caracteres, con al menos una letra y un número.',
    codigoInvalido: 'El código tiene 6 dígitos.',
    valorInvalido: 'Valor inválido.',
    filtroInvalido: (permitidos) => `Valor no permitido. Usa: ${permitidos.join(', ')}.`,
    busquedaLarga: (max) => `La búsqueda debe tener máximo ${max} caracteres.`,
  },

  correo: {
    asunto: (codigo) => `${codigo} es tu código de ¿Dónde está?`,
    texto: (nombre, codigo, minutos) =>
      `Hola, ${nombre}.\n\nTu código de verificación para ¿Dónde está? es: ${codigo}\n\n` +
      `Vence en ${minutos} minutos. Si no creaste una cuenta, ignora este correo.\n\n` +
      '¿Dónde está? · Proyecto escolar · no oficial del Tec Laguna',
  },
};
