import { Router, Response } from 'express';
import mongoose from 'mongoose';
import Notification from '../models/Notification';
import { verifyToken, AuthRequest } from '../middleware/authMiddleware';
import connectDB from '../lib/db';

const router = Router();

function resolveUserId(req: AuthRequest): string {
  const decoded = req.user as { id?: string; _id?: string; userId?: string };
  return String(decoded.id || decoded._id || decoded.userId || '');
}

// GET /api/notifications
router.get('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({ userId, isRead: false });

    res.json({ success: true, data: notifications, unreadCount });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// PUT /api/notifications/read/:id
router.put('/read/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid notification id' });
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId },
      { $set: { isRead: true } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    res.json({ success: true, data: notification });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// PUT /api/notifications/read-all
router.put('/read-all', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    await Notification.updateMany({ userId, isRead: false }, { $set: { isRead: true } });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

export default router;
