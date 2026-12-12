import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES } from '../constants/catalogos.js';
import { MENSAJES as M } from '../constants/mensajes.js';

const { Schema } = mongoose;

const usuarioSchema = new Schema(
  {
    // Alumno: número de control (8 dígitos). Admin: identificador tipo ADMIN01.
    numeroControl: {
      type: String,
      required: [true, M.campos.requerido],
      unique: true,
      trim: true,
      uppercase: true,
    },
    nombre: { type: String, required: [true, M.campos.requerido], trim: true },
    correo: { type: String, trim: true, lowercase: true },
    password: { type: String, required: true, select: false },
    rol: { type: String, enum: ROLES, default: 'usuario' },
    verificado: { type: Boolean, default: false },
    codigoVerificacion: { type: String, select: false },
    codigoExpira: { type: Date, select: false },
    codigoEnviadoEn: { type: Date, select: false },
    codigoIntentos: { type: Number, default: 0, select: false },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.password;
        delete ret.codigoVerificacion;
        delete ret.codigoExpira;
        delete ret.codigoEnviadoEn;
        delete ret.codigoIntentos;
        return ret;
      },
    },
  }
);

usuarioSchema.pre('save', async function hashearPassword() {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

usuarioSchema.methods.compararPassword = function compararPassword(password) {
  return bcrypt.compare(password, this.password);
};

// Datos públicos del usuario para el frontend (AuthContext).
usuarioSchema.methods.perfil = function perfil() {
  return {
    _id: this._id,
    numeroControl: this.numeroControl,
    nombre: this.nombre,
    correo: this.correo ?? null,
    rol: this.rol,
  };
};

export default mongoose.model('Usuario', usuarioSchema);
