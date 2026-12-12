import Objeto from '../models/Objeto.js';
import { ApiError, errores } from '../utils/ApiError.js';
import { MENSAJES as M } from '../constants/mensajes.js';
import {
  TIPOS,
  ESTATUS,
  CATEGORIAS,
  ESTATUS_VISIBLES_POR_DEFECTO,
  REGEX,
  PAGINACION,
  BUSQUEDA,
} from '../constants/catalogos.js';

// Campos que el usuario puede mandar al crear; el admin además puede cambiar "estatus" al editar.
const CAMPOS_REPORTE = [
  'nombre',
  'descripcion',
  'tipo',
  'categoria',
  'lugar',
  'fecha',
  'imagenUrl',
  'telefonoContacto',
];

// Sin sesión no se exponen datos de contacto ni quién reclamó/cerró.
const PROYECCION_PUBLICA = '-telefonoContacto -reclamadoPor -cerradoPor';

// ---------- utilidades ----------

function tomarCampos(cuerpo, campos) {
  const datos = {};
  for (const campo of campos) {
    if (cuerpo?.[campo] !== undefined) datos[campo] = cuerpo[campo];
  }
  return datos;
}

function validarId(id) {
  if (typeof id !== 'string' || !REGEX.objectId.test(id)) throw errores.idInvalido();
}

function leerFiltro(query, nombre, permitidos, detalles) {
  const valor = query[nombre];
  if (valor === undefined || valor === '') return undefined;
  if (typeof valor !== 'string' || !permitidos.includes(valor)) {
    detalles[nombre] = M.campos.filtroInvalido(permitidos);
    return undefined;
  }
  return valor;
}

// ?q= → texto limpio, o undefined si no hay búsqueda. Una sola vez y como texto (no arreglos ni objetos).
function leerBusqueda(query, detalles) {
  const valor = query.q;
  if (valor === undefined) return undefined;
  if (typeof valor !== 'string') {
    detalles.q = M.campos.valorInvalido;
    return undefined;
  }
  const texto = valor.trim().replace(/\s+/g, ' ');
  if (texto.length > BUSQUEDA.longitudMaxima) {
    detalles.q = M.campos.busquedaLarga(BUSQUEDA.longitudMaxima);
    return undefined;
  }
  return texto || undefined;
}

// Variantes con y sin acento (y su mayúscula) de cada vocal y la ñ.
const VARIANTES = {
  a: 'aáàäâAÁÀÄÂ',
  e: 'eéèëêEÉÈËÊ',
  i: 'iíìïîIÍÌÏÎ',
  o: 'oóòöôOÓÒÖÔ',
  u: 'uúùüûUÚÙÜÛ',
  n: 'nñNÑ',
};

// Texto del usuario → patrón seguro: se escapan los caracteres especiales de regex y la
// búsqueda ignora mayúsculas y acentos ("quimica" encuentra "Química").
function patronBusqueda(texto) {
  const sinAcentos = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return [...sinAcentos]
    .map((c) => (VARIANTES[c] ? `[${VARIANTES[c]}]` : c.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&')))
    .join('');
}

function leerPaginacion(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(
    PAGINACION.limiteMaximo,
    Math.max(1, Number.parseInt(query.limit, 10) || PAGINACION.limitePorDefecto)
  );
  return { page, limit, skip: (page - 1) * limit };
}

async function paginar(filtro, query, { proyeccion, populates = [] } = {}) {
  const { page, limit, skip } = leerPaginacion(query);
  let consulta = Objeto.find(filtro).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit);
  if (proyeccion) consulta = consulta.select(proyeccion);
  for (const [ruta, campos] of populates) consulta = consulta.populate(ruta, campos);

  const [data, total] = await Promise.all([consulta.lean(), Objeto.countDocuments(filtro)]);
  return { data, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

async function buscarOFallar(id) {
  validarId(id);
  const objeto = await Objeto.findById(id);
  if (!objeto) throw errores.objetoNoEncontrado();
  return objeto;
}

// Ajusta los campos de reclamo/cierre cuando el admin cambia el estatus a mano (PUT).
function aplicarCambioEstatus(objeto, nuevo, admin) {
  if (nuevo === objeto.estatus) return;
  if (nuevo === 'activo') {
    objeto.reclamadoPor = undefined;
    objeto.fechaReclamo = undefined;
  }
  if (nuevo === 'activo' || nuevo === 'reclamado') {
    objeto.cerradoPor = undefined;
    objeto.fechaCierre = undefined;
  }
  if (nuevo === 'cerrado') {
    objeto.cerradoPor = admin._id;
    objeto.fechaCierre = new Date();
  }
  objeto.estatus = nuevo;
}

const POPULATE_COMPLETO = [
  ['reportadoPor', 'nombre correo numeroControl'],
  ['reclamadoPor', 'nombre numeroControl'],
  ['cerradoPor', 'nombre'],
];

async function poblar(objeto) {
  for (const [ruta, campos] of POPULATE_COMPLETO) await objeto.populate(ruta, campos);
  return objeto;
}

// ---------- controladores ----------

// GET /api/objetos?q=&tipo=&estatus=&categoria=&page=&limit=
export async function listar(req, res) {
  const detalles = {};
  const tipo = leerFiltro(req.query, 'tipo', TIPOS, detalles);
  const estatus = leerFiltro(req.query, 'estatus', ESTATUS, detalles);
  const categoria = leerFiltro(req.query, 'categoria', CATEGORIAS, detalles);
  const q = leerBusqueda(req.query, detalles);
  if (Object.keys(detalles).length > 0) throw errores.validacion(detalles);

  const filtro = { estatus: estatus ?? { $in: ESTATUS_VISIBLES_POR_DEFECTO } };
  if (tipo) filtro.tipo = tipo;
  if (categoria) filtro.categoria = categoria;
  if (q) {
    const regex = { $regex: patronBusqueda(q), $options: 'i' };
    filtro.$or = [{ nombre: regex }, { descripcion: regex }];
  }

  // El admin ve quién reclamó (Panel admin); el resto, la vista pública.
  const opciones =
    req.usuario?.rol === 'admin'
      ? { populates: [['reclamadoPor', 'nombre numeroControl'], ['cerradoPor', 'nombre']] }
      : { proyeccion: PROYECCION_PUBLICA };

  res.json(await paginar(filtro, req.query, opciones));
}

// GET /api/objetos/mios
export async function mios(req, res) {
  const filtro = { reportadoPor: req.usuario._id };
  res.json(
    await paginar(filtro, req.query, {
      populates: [['reclamadoPor', 'nombre'], ['cerradoPor', 'nombre']],
    })
  );
}

// GET /api/objetos/:id  (contacto solo con sesión)
export async function obtener(req, res) {
  validarId(req.params.id);
  const conSesion = Boolean(req.usuario);

  let consulta = Objeto.findById(req.params.id);
  if (conSesion) {
    for (const [ruta, campos] of POPULATE_COMPLETO) consulta = consulta.populate(ruta, campos);
  } else {
    consulta = consulta.select(PROYECCION_PUBLICA);
  }

  const objeto = await consulta.lean();
  if (!objeto) throw errores.objetoNoEncontrado();

  objeto.contacto = conSesion
    ? { correo: objeto.reportadoPor?.correo ?? null, telefono: objeto.telefonoContacto ?? null }
    : null;

  res.json(objeto);
}

// POST /api/objetos
export async function crear(req, res) {
  const datos = tomarCampos(req.body, CAMPOS_REPORTE);
  const objeto = await Objeto.create({ ...datos, reportadoPor: req.usuario._id });
  res.status(201).json(await poblar(objeto));
}

// PUT /api/objetos/:id  (admin)
export async function actualizar(req, res) {
  const objeto = await buscarOFallar(req.params.id);
  const datos = tomarCampos(req.body, CAMPOS_REPORTE);
  const nuevoEstatus = req.body?.estatus;

  objeto.set(datos);
  if (nuevoEstatus !== undefined) {
    if (typeof nuevoEstatus !== 'string' || !ESTATUS.includes(nuevoEstatus)) {
      throw errores.validacion({ estatus: M.campos.opcionInvalida });
    }
    aplicarCambioEstatus(objeto, nuevoEstatus, req.usuario);
  }

  await objeto.save();
  res.json(await poblar(objeto));
}

// PATCH /api/objetos/:id/reclamar  ("Es mío" / "Lo tengo")
export async function reclamar(req, res) {
  validarId(req.params.id);
  const objeto = await Objeto.findOneAndUpdate(
    { _id: req.params.id, estatus: 'activo', reportadoPor: { $ne: req.usuario._id } },
    { $set: { estatus: 'reclamado', reclamadoPor: req.usuario._id, fechaReclamo: new Date() } },
    { returnDocument: 'after' }
  );

  if (!objeto) {
    const existente = await Objeto.findById(req.params.id).select('estatus reportadoPor').lean();
    if (!existente) throw errores.objetoNoEncontrado();
    if (existente.reportadoPor.equals(req.usuario._id)) {
      throw new ApiError(403, M.reclamoPropio, { codigo: 'RECLAMO_PROPIO' });
    }
    throw new ApiError(409, M.noReclamable, { codigo: 'NO_RECLAMABLE' });
  }

  res.json(await poblar(objeto));
}

// PATCH /api/objetos/:id/cerrar  (admin)
export async function cerrar(req, res) {
  validarId(req.params.id);
  const objeto = await Objeto.findOneAndUpdate(
    { _id: req.params.id, estatus: { $in: ['activo', 'reclamado'] } },
    { $set: { estatus: 'cerrado', cerradoPor: req.usuario._id, fechaCierre: new Date() } },
    { returnDocument: 'after' }
  );

  if (!objeto) {
    const existe = await Objeto.exists({ _id: req.params.id });
    if (!existe) throw errores.objetoNoEncontrado();
    throw new ApiError(409, M.noCerrable, { codigo: 'NO_CERRABLE' });
  }

  res.json(await poblar(objeto));
}

// DELETE /api/objetos/:id  (admin)
export async function eliminar(req, res) {
  validarId(req.params.id);
  const objeto = await Objeto.findByIdAndDelete(req.params.id);
  if (!objeto) throw errores.objetoNoEncontrado();
  res.json({ ok: true, mensaje: M.eliminadoOk, _id: objeto._id });
}
