import { estadoDB } from '../config/db.js';

// GET /api/health
export function health(_req, res) {
  res.json({
    ok: true,
    app: '¿Dónde está?',
    db: estadoDB(),
    uptime: Math.round(process.uptime()),
  });
}
