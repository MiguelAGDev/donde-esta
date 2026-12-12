import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const requeridas = ['MONGODB_URI', 'JWT_SECRET'];
const faltantes = requeridas.filter((clave) => !process.env[clave]);

if (faltantes.length > 0) {
  console.error(
    `[config] Faltan variables de entorno: ${faltantes.join(', ')}. ` +
      'Copia backend/.env.example como backend/.env y complétalo.'
  );
  process.exit(1);
}

const lista = (valor) =>
  (valor || '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  corsOrigin: lista(process.env.CORS_ORIGIN || 'http://localhost:5173'),
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
  mailFrom: process.env.MAIL_FROM || process.env.SMTP_USER || '',
  correoDominio: process.env.CORREO_DOMINIO || 'correo.itlalaguna.edu.mx',
  admin: {
    usuario: (process.env.ADMIN_USUARIO || 'ADMIN01').trim().toUpperCase(),
    password: process.env.ADMIN_PASSWORD || '',
  },
  demo: {
    numeroControl: (process.env.DEMO_NUMERO_CONTROL || '22130001').trim(),
    password: process.env.DEMO_PASSWORD || '',
  },
};

env.esProduccion = env.nodeEnv === 'production';
// Solo "npm test" usa NODE_ENV=test: no se envían correos y el código de verificación
// viaja en la respuesta (codigoPrueba) para poder probar el registro de punta a punta.
env.esTest = env.nodeEnv === 'test';
env.smtpConfigurado = Boolean(env.smtp.user && env.smtp.pass);

if (env.esProduccion && env.jwtSecret.length < 32) {
  console.warn('[config] JWT_SECRET es corto para producción: usa al menos 32 caracteres aleatorios.');
}

export default env;
