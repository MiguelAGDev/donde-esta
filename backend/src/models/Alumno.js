import mongoose from 'mongoose';
import { REGEX } from '../constants/catalogos.js';
import { MENSAJES as M } from '../constants/mensajes.js';

// Padrón de alumnos (solo lectura para la app; lo llena el seed).
const alumnoSchema = new mongoose.Schema(
  {
    numeroControl: {
      type: String,
      required: [true, M.campos.requerido],
      unique: true,
      trim: true,
      match: [REGEX.numeroControl, M.campos.numeroControlInvalido],
    },
    nombre: { type: String, required: [true, M.campos.requerido], trim: true },
    carrera: { type: String, required: [true, M.campos.requerido], trim: true },
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model('Alumno', alumnoSchema);
