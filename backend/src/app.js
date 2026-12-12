import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import env from './config/env.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import objetosRoutes from './routes/objetos.routes.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 'loopback'); // detrás de Nginx en OCI

// Middleware base: logger, CORS y JSON
app.use(morgan(env.esProduccion ? 'combined' : 'dev'));
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '100kb' }));

// Rutas
app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/objetos', objetosRoutes);

// 404 y errores (siempre al final)
app.use(notFound);
app.use(errorHandler);

export default app;
