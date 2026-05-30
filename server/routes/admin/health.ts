import { Router, Response } from 'express';
import { checkDbConnected } from '../../lib/dbHealth';

const router = Router();

/** GET /api/admin/health — database connectivity for admin dashboard */
router.get('/', async (_req, res: Response) => {
  const dbConnected = await checkDbConnected();
  if (!dbConnected) {
    return res.status(503).json({
      success: false,
      dbConnected: false,
      message: 'Database unavailable. Check MONGO_URI in server/.env and your network.',
    });
  }
  return res.json({ success: true, dbConnected: true });
});

export default router;
