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

async function leerAlumnosLocales() {
  const ruta = new URL('../../seed.local.json', import.meta.url);
  let contenido;
  try {
    contenido = await readFile(ruta, 'utf8');
  } catch {
    return [];
  }
  let alumnos;
  try {
    alumnos = JSON.parse(contenido).alumnos ?? [];
  } catch {
    fallar('seed.local.json no es un JSON válido.');
  }
  for (const a of alumnos) {
    if (!REGEX.numeroControl.test(a.numeroControl ?? '') || !a.nombre || !a.carrera) {
      fallar(`seed.local.json: alumno inválido ${JSON.stringify(a)} (numeroControl NN13NNNN, nombre, carrera).`);
    }
  }
  return alumnos;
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
  const locales = await leerAlumnosLocales();
  const padron = [...ALUMNOS, ...locales];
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
  console.log(`  · Admin: ${admin.numeroControl}  (contraseña: ADMIN_PASSWORD de tu .env)`);
  console.log(`  · Demo:  ${usuarios.demo.numeroControl}  (contraseña: DEMO_PASSWORD de tu .env)`);
}

try {
  await main();
} catch (error) {
  console.error('[seed] Error:', error);
  process.exitCode = 1;
} finally {
  await desconectarDB();
}
