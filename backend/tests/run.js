// npm test → base de prueba limpia + API en modo test + Newman + apagado.
// No usa tu .env ni toca la base de desarrollo: todo vive en "donde_esta_test".
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import newman from 'newman';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const COLECCION = path.join(RAIZ, 'tests', 'donde-esta.tests.postman_collection.json');
const PUERTO = process.env.TEST_PORT || '3100';
const MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/donde_esta_test';

if (!/_test(\?|$)/.test(new URL(MONGODB_URI).pathname)) {
  console.error(`[test] La base de prueba debe terminar en "_test" (recibí ${MONGODB_URI}). No se toca nada.`);
  process.exit(1);
}

const aleatoria = (prefijo) => `${prefijo}${crypto.randomBytes(6).toString('hex')}7`;

const entorno = {
  ...process.env,
  NODE_ENV: 'test',
  PORT: PUERTO,
  MONGODB_URI,
  JWT_SECRET: crypto.randomBytes(48).toString('hex'),
  JWT_EXPIRES_IN: '2h',
  CORS_ORIGIN: 'http://localhost:5173',
  SMTP_USER: '',
  SMTP_PASS: '',
  ADMIN_USUARIO: 'ADMIN01',
  ADMIN_PASSWORD: aleatoria('Admin'),
  DEMO_NUMERO_CONTROL: '22130001',
  DEMO_PASSWORD: aleatoria('Demo'),
};

let api;

function apagarApi() {
  if (api && api.exitCode === null) api.kill();
}

function fallar(mensaje) {
  console.error(`[test] ${mensaje}`);
  apagarApi();
  process.exit(1);
}

async function esperarApi(url, intentos = 50) {
  for (let i = 0; i < intentos; i++) {
    if (api.exitCode !== null) return false;
    try {
      const r = await fetch(url);
      if (r.ok) return true;
    } catch {
      /* todavía no levanta */
    }
    await new Promise((res) => setTimeout(res, 200));
  }
  return false;
}

async function tokensEspeciales() {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const demo = await mongoose.connection.db
    .collection('usuarios')
    .findOne({ numeroControl: entorno.DEMO_NUMERO_CONTROL });
  await mongoose.disconnect();
  const id = demo._id.toString();
  return {
    // Firmado con el secreto real pero ya vencido → 401 TOKEN_EXPIRADO
    tokenVencido: jwt.sign({ id, rol: 'usuario' }, entorno.JWT_SECRET, { expiresIn: -10 }),
    // Usuario normal que dice ser admin en el token → el rol sale de la BD → 403
    tokenRolFalso: jwt.sign({ id, rol: 'admin' }, entorno.JWT_SECRET, { expiresIn: '5m' }),
  };
}

// 1. Base de prueba limpia
console.log(`[test] Base de prueba: ${MONGODB_URI}`);
const seed = spawnSync(process.execPath, ['src/seed/seed.js', '--reset'], {
  cwd: RAIZ,
  env: entorno,
  encoding: 'utf8',
});
if (seed.status !== 0) fallar(`El seed falló (¿MongoDB está corriendo?):\n${seed.stdout}${seed.stderr}`);

// 2. API en modo test
api = spawn(process.execPath, ['src/server.js'], { cwd: RAIZ, env: entorno, stdio: ['ignore', 'pipe', 'pipe'] });
let logApi = '';
api.stdout.on('data', (d) => (logApi += d));
api.stderr.on('data', (d) => (logApi += d));
process.on('exit', apagarApi);
process.on('SIGINT', () => fallar('Interrumpido.'));

const base = `http://localhost:${PUERTO}/api`;
if (!(await esperarApi(`${base}/health`))) {
  fallar(`La API de prueba no levantó en el puerto ${PUERTO} (¿está ocupado?):\n${logApi}`);
}
console.log(`[test] API de prueba arriba en ${base}\n`);

// 3. Newman
const especiales = await tokensEspeciales();
const variables = {
  baseUrl: base,
  adminUsuario: entorno.ADMIN_USUARIO,
  adminPassword: entorno.ADMIN_PASSWORD,
  demoNumeroControl: entorno.DEMO_NUMERO_CONTROL,
  demoPassword: entorno.DEMO_PASSWORD,
  ...especiales,
};

newman.run(
  {
    collection: COLECCION,
    envVar: Object.entries(variables).map(([key, value]) => ({ key, value })),
    reporters: ['cli'],
  },
  (error, resumen) => {
    apagarApi();
    if (error) fallar(`Newman no pudo correr: ${error.message}`);
    const fallos = resumen.run.failures.length;
    const errores500 = (logApi.match(/\[error\]/g) || []).length;
    if (errores500 > 0) {
      console.error(`[test] La API registró ${errores500} error(es) 500:\n${logApi}`);
    }
    console.log(fallos === 0 && errores500 === 0 ? '\n[test] ✅ Todo pasó.' : '\n[test] ❌ Hubo fallos.');
    process.exit(fallos === 0 && errores500 === 0 ? 0 : 1);
  }
);
