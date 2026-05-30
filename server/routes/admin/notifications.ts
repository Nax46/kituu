import { Router, Response } from 'express';
import AdminNotification from '../../models/AdminNotification';
import connectDB from '../../lib/db';
import { AuthRequest } from '../../middleware/authMiddleware';

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const rows = await AdminNotification.find().sort({ createdAt: -1 }).limit(limit);
    const unreadCount = await AdminNotification.countDocuments({ isRead: false });

    res.json({ success: true, data: { notifications: rows, unreadCount } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/read-all', async (_req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });
    await AdminNotification.updateMany({ isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All notifications marked read' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/:id/read', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const row = await AdminNotification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true },
    );
    if (!row) return res.status(404).json({ success: false, message: 'Notification not found' });
    res.json({ success: true, data: row });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
