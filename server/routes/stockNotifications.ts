import { Router, Response } from 'express';
import connectDB from '../lib/db';
import { verifyToken, AuthRequest } from '../middleware/authMiddleware';
import { createStockNotification } from '../services/inventoryService';

const router = Router();

router.post('/', async (req, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const productId = Number(req.body.productId);
    const email = String(req.body.email || '').trim();
    if (!productId || !email) {
      return res.status(400).json({ success: false, message: 'Product ID and email are required' });
    }

    let userId: string | undefined;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      try {
        const jwt = await import('jsonwebtoken');
        const decoded = jwt.default.verify(
          authHeader.split(' ')[1],
          process.env.JWT_SECRET || 'canvas_aryan_art_secret_2024_secure',
        ) as { id?: string };
        userId = decoded.id;
      } catch {
        /* optional auth */
      }
    }

    const row = await createStockNotification({ productId, email, userId });
    res.status(201).json({ success: true, data: row, message: 'We will notify you when this item is back in stock.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(400).json({ success: false, message });
  }
});

export default router;
