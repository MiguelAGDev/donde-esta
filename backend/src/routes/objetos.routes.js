import { Router } from 'express';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import {
  listar,
  mios,
  obtener,
  crear,
  actualizar,
  reclamar,
  cerrar,
  eliminar,
} from '../controllers/objetos.controller.js';

const router = Router();

router.get('/', optionalAuth, listar);
router.get('/mios', requireAuth, mios); // antes de "/:id"
router.get('/:id', optionalAuth, obtener);
router.post('/', requireAuth, crear);
router.put('/:id', requireAuth, requireRole('admin'), actualizar);
router.patch('/:id/reclamar', requireAuth, reclamar);
router.patch('/:id/cerrar', requireAuth, requireRole('admin'), cerrar);
router.delete('/:id', requireAuth, requireRole('admin'), eliminar);

export default router;
