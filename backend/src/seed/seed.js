// npm run seed        → idempotente: actualiza padrón y usuarios; inserta objetos solo si no hay.
// npm run seed:reset  → borra objetos, usuarios y padrón, y vuelve a cargar todo.
import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import env from '../config/env.js';
import { conectarDB, desconectarDB } from '../config/db.js';
import Alumno from '../models/Alumno.js';
import Usuario from '../models/Usuario.js';
import Objeto from '../models/Objeto.js';
import { REGEX } from '../constants/catalogos.js';
import { correoInstitucional } from '../utils/verificacion.js';
import { ALUMNOS, REPORTEROS_EJEMPLO } from './datos/alumnos.js';
import { OBJETOS } from './datos/objetos.js';

const reset = process.argv.includes('--reset');
const DIA = 24 * 60 * 60 * 1000;

function fallar(mensaje) {
  console.error(`[seed] ${mensaje}`);
  process.exit(1);
}

const REGEX_USUARIO_ADMIN = /^[A-Z][A-Z0-9]{2,19}$/;

// backend/seed.local.json (no se sube a Git):
// {
//   "alumnos": [ { "numeroControl", "nombre", "carrera" } ],            ← se agregan al padrón
//   "cuentas": {
//     "admins":  [ { "usuario": "ADMIN00", "nombre"?, "password" } ],   ← cuentas admin
//     "alumnos": [ { "numeroControl", "password" } ]                     ← cuentas ya verificadas
//   }
// }
async function leerLocal() {
  // Las pruebas (npm test) usan sus propias contraseñas: el archivo local no debe cambiarlas.
  if (env.esTest) return { alumnos: [], admins: [], cuentasAlumnos: [] };
  const ruta = new URL('../../seed.local.json', import.meta.url);
  let contenido;
  try {
    contenido = await readFile(ruta, 'utf8');
  } catch {
    return { alumnos: [], admins: [], cuentasAlumnos: [] };
  }
  let datos;
  try {
    datos = JSON.parse(contenido);
  } catch {
    fallar('seed.local.json no es un JSON válido.');
  }
  const alumnos = datos.alumnos ?? [];
  const admins = datos.cuentas?.admins ?? [];
  const cuentasAlumnos = datos.cuentas?.alumnos ?? [];

  for (const a of alumnos) {
    if (!REGEX.numeroControl.test(a.numeroControl ?? '') || !a.nombre || !a.carrera) {
      fallar(`seed.local.json: alumno inválido ${JSON.stringify(a)} (numeroControl NN13NNNN, nombre, carrera).`);
    }
  }
  for (const c of admins) {
    if (!REGEX_USUARIO_ADMIN.test(String(c.usuario ?? '').toUpperCase())) {
      fallar(`seed.local.json: admin inválido "${c.usuario}" (letras y números, ej. ADMIN00).`);
    }
    if (!REGEX.password.test(c.password ?? '')) fallar(`seed.local.json: la contraseña de ${c.usuario} es débil.`);
  }
  for (const c of cuentasAlumnos) {
    if (!REGEX.numeroControl.test(c.numeroControl ?? '')) fallar(`seed.local.json: cuenta inválida "${c.numeroControl}".`);
    if (!REGEX.password.test(c.password ?? '')) fallar(`seed.local.json: la contraseña de ${c.numeroControl} es débil.`);
  }
  return { alumnos, admins, cuentasAlumnos };
}

async function guardarUsuario({ numeroControl, nombre, correo, rol, password }) {
  let usuario = await Usuario.findOne({ numeroControl: numeroControl.toUpperCase() });
  if (!usuario) usuario = new Usuario({ numeroControl });
  usuario.set({ nombre, correo, rol, password, verificado: true });
  await usuario.save();
  return usuario;
}

async function main() {
  if (!env.admin.password) fallar('Define ADMIN_PASSWORD en backend/.env.');
  if (!env.demo.password) fallar('Define DEMO_PASSWORD en backend/.env.');
  if (!REGEX.password.test(env.demo.password)) {
    fallar('DEMO_PASSWORD debe tener mínimo 8 caracteres, con al menos una letra y un número.');
  }

  await conectarDB();

  if (reset) {
    await Promise.all([Objeto.deleteMany({}), Usuario.deleteMany({}), Alumno.deleteMany({})]);
    console.log('[seed] Colecciones vaciadas (--reset).');
  }

  // 1. Padrón (ficticio + equipo desde seed.local.json)
  const local = await leerLocal();
  const locales = local.alumnos;
  const padron = [...ALUMNOS.filter((a) => !locales.some((l) => l.numeroControl === a.numeroControl)), ...locales];
  await Alumno.bulkWrite(
    padron.map((a) => ({
      updateOne: { filter: { numeroControl: a.numeroControl }, update: { $set: a }, upsert: true },
    }))
  );
  console.log(`[seed] Padrón: ${padron.length} alumnos (${locales.length} desde seed.local.json).`);

  // 2. Usuarios: admin, demo y reporteros de ejemplo (todos verificados)
  const admin = await guardarUsuario({
    numeroControl: env.admin.usuario,
    nombre: 'Administración ¿Dónde está?',
    correo: undefined,
    rol: 'admin',
    password: env.admin.password,
  });

  const alumnoDemo = padron.find((a) => a.numeroControl === env.demo.numeroControl);
  if (!alumnoDemo) fallar(`DEMO_NUMERO_CONTROL=${env.demo.numeroControl} no está en el padrón.`);

  const usuarios = {
    demo: await guardarUsuario({
      numeroControl: alumnoDemo.numeroControl,
      nombre: alumnoDemo.nombre,
      correo: correoInstitucional(alumnoDemo.numeroControl),
      rol: 'usuario',
      password: env.demo.password,
    }),
  };

  for (const [clave, numeroControl] of Object.entries(REPORTEROS_EJEMPLO)) {
    const alumno = padron.find((a) => a.numeroControl === numeroControl);
    usuarios[clave] = await guardarUsuario({
      numeroControl,
      nombre: alumno.nombre,
      correo: correoInstitucional(numeroControl),
      rol: 'usuario',
      password: `${crypto.randomBytes(18).toString('base64url')}9a`,
    });
  }
  console.log(`[seed] Usuarios: admin ${admin.numeroControl}, demo ${usuarios.demo.numeroControl} y ${Object.keys(REPORTEROS_EJEMPLO).length} de ejemplo.`);

  // 2b. Cuentas de seed.local.json (las contraseñas viven solo en ese archivo).
  const cuentasLocales = [];
  for (const c of local.admins) {
    const u = await guardarUsuario({
      numeroControl: c.usuario.toUpperCase(),
      nombre: c.nombre || `Administración ${c.usuario.toUpperCase()}`,
      correo: undefined,
      rol: 'admin',
      password: c.password,
    });
    cuentasLocales.push(`${u.numeroControl} (admin)`);
  }
  for (const c of local.cuentasAlumnos) {
    const alumno = padron.find((a) => a.numeroControl === c.numeroControl);
    if (!alumno) fallar(`seed.local.json: la cuenta ${c.numeroControl} no está en el padrón; agrégalo en "alumnos".`);
    const u = await guardarUsuario({
      numeroControl: alumno.numeroControl,
      nombre: alumno.nombre,
      correo: correoInstitucional(alumno.numeroControl),
      rol: 'usuario',
      password: c.password,
    });
    cuentasLocales.push(u.numeroControl);
  }
  if (cuentasLocales.length) console.log(`[seed] Cuentas de seed.local.json: ${cuentasLocales.join(', ')}.`);

  // 3. Objetos (solo si la colección está vacía)
  const existentes = await Objeto.countDocuments();
  if (existentes > 0) {
    console.log(`[seed] Objetos: ya hay ${existentes}; no se insertan (usa "npm run seed:reset" para recargar).`);
  } else {
    const ahora = Date.now();
    const documentos = OBJETOS.map(({ dias, reporta, reclama, estatus = 'activo', ...datos }, i) => {
      // createdAt nunca en el futuro y escalonado (un minuto por posición) para un orden estable;
      // la fecha del objeto queda unas horas antes de su reporte.
      const createdAt = new Date(ahora - dias * DIA - i * 60 * 1000);
      const fecha = new Date(createdAt.getTime() - 3 * 60 * 60 * 1000);
      const doc = {
        ...datos,
        fecha,
        estatus,
        reportadoPor: usuarios[reporta]._id,
        createdAt,
      };
      if (reclama) {
        doc.reclamadoPor = usuarios[reclama]._id;
        doc.fechaReclamo = new Date(fecha.getTime() + DIA / 2);
      }
      if (estatus === 'cerrado') {
        doc.cerradoPor = admin._id;
        doc.fechaCierre = new Date(fecha.getTime() + DIA);
      }
      return doc;
    });
    await Objeto.insertMany(documentos);
    console.log(`[seed] Objetos: ${documentos.length} insertados.`);
  }

  console.log('\n[seed] Listo. Cuentas para probar:');
  const adminEnArchivo = local.admins.some((c) => c.usuario.toUpperCase() === admin.numeroControl);
  console.log(`  · Admin: ${admin.numeroControl}  (contraseña: ${adminEnArchivo ? 'la de seed.local.json' : 'ADMIN_PASSWORD de tu .env'})`);
  console.log(`  · Demo:  ${usuarios.demo.numeroControl}  (contraseña: DEMO_PASSWORD de tu .env)`);
  if (cuentasLocales.length) console.log('  · Las de seed.local.json: contraseñas en ese mismo archivo.');
}

try {
  await main();
} catch (error) {
  console.error('[seed] Error:', error);
  process.exitCode = 1;
} finally {
  await desconectarDB();
}
