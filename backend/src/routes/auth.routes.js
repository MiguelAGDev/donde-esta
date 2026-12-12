import { Router } from 'express';
import { registro, verificar, reenviarCodigo, login } from '../controllers/auth.controller.js';

const router = Router();

router.post('/registro', registro);
router.post('/verificar', verificar);
router.post('/reenviar-codigo', reenviarCodigo);
router.post('/login', login);

export default router;
