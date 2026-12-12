import env from './config/env.js';
import app from './app.js';
import { conectarDB, desconectarDB } from './config/db.js';

try {
  await conectarDB();
} catch (error) {
  console.error(`[db] No se pudo conectar a MongoDB (${env.mongoUri}): ${error.message}`);
  process.exit(1);
}

const servidor = app.listen(env.port, () => {
  console.log(`[api] ¿Dónde está? escuchando en http://localhost:${env.port}/api (${env.nodeEnv})`);
  if (!env.smtpConfigurado) {
    console.log(
      env.esProduccion
        ? '[api] ⚠️  SMTP sin configurar en producción: el registro fallará hasta definir SMTP_USER y SMTP_PASS.'
        : '[api] SMTP sin configurar: los códigos de verificación se imprimen en esta consola.'
    );
  }
});

async function apagar(senal) {
  console.log(`[api] ${senal} recibido, cerrando…`);
  servidor.close();
  await desconectarDB();
  process.exit(0);
}

process.on('SIGINT', () => apagar('SIGINT'));
process.on('SIGTERM', () => apagar('SIGTERM'));
