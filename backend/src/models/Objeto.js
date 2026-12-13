import mongoose from 'mongoose';
import { TIPOS, ESTATUS, CATEGORIAS, LUGARES, REGEX } from '../constants/catalogos.js';
import { MENSAJES as M } from '../constants/mensajes.js';

const { Schema } = mongoose;
const C = M.campos;

// "" o solo espacios → campo vacío (permite borrar opcionales desde el formulario).
const vacioAUndefined = (valor) =>
  typeof valor === 'string' && valor.trim() === '' ? undefined : valor;

const objetoSchema = new Schema(
  {
    nombre: {
      type: String,
      required: [true, C.requerido],
      trim: true,
      minlength: [3, C.minimo],
      maxlength: [80, C.maximo],
    },
    descripcion: {
      type: String,
      required: [true, C.requerido],
      trim: true,
      minlength: [10, C.minimo],
      maxlength: [500, C.maximo],
    },
    tipo: {
      type: String,
      required: [true, C.requerido],
      enum: { values: TIPOS, message: C.opcionInvalida },
    },
    categoria: {
      type: String,
      required: [true, C.requerido],
      enum: { values: CATEGORIAS, message: C.opcionInvalida },
    },
    lugar: {
      type: String,
      required: [true, C.requerido],
      enum: { values: LUGARES, message: C.opcionInvalida },
    },
    fecha: {
      type: Date,
      required: [true, C.requerido],
      validate: {
        validator: (valor) => valor <= new Date(),
        message: C.fechaFutura,
      },
    },
    estatus: {
      type: String,
      enum: { values: ESTATUS, message: C.opcionInvalida },
      default: 'activo',
    },
    imagenUrl: {
      type: String,
      trim: true,
      set: vacioAUndefined,
      maxlength: [500, C.maximo],
      match: [REGEX.url, C.urlInvalida],
    },
    telefonoContacto: {
      type: String,
      trim: true,
      set: vacioAUndefined,
      match: [REGEX.telefono, C.telefonoInvalido],
    },
    reportadoPor: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
    reclamadoPor: { type: Schema.Types.ObjectId, ref: 'Usuario' },
    // Teléfono opcional que deja quien reclama, para que el que reportó lo contacte.
    telefonoReclamo: {
      type: String,
      trim: true,
      set: vacioAUndefined,
      match: [REGEX.telefono, C.telefonoInvalido],
    },
    fechaReclamo: { type: Date },
    cerradoPor: { type: Schema.Types.ObjectId, ref: 'Usuario' },
    fechaCierre: { type: Date },
  },
  { timestamps: true, versionKey: false }
);

objetoSchema.index({ estatus: 1, createdAt: -1 });
objetoSchema.index({ reportadoPor: 1, createdAt: -1 });

export default mongoose.model('Objeto', objetoSchema);
