import mongoose from 'mongoose';
import env from './env.js';

mongoose.set('strictQuery', true);

export async function conectarDB() {
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
  console.log(`[db] MongoDB conectado · base "${mongoose.connection.name}"`);
}

export async function desconectarDB() {
  await mongoose.disconnect();
}

export function estadoDB() {
  return mongoose.connection.readyState === 1 ? 'conectada' : 'desconectada';
}
