import { Router, Response } from 'express';
import User from '../../models/User';
import UserOrder from '../../models/Order';
import connectDB from '../../lib/db';
import { AuthRequest } from '../../middleware/authMiddleware';

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const q = String(req.query.q || '').trim();
    const filter: Record<string, unknown> = { role: { $ne: 'admin' } };
    if (q) {
      filter.$or = [
        { name: new RegExp(q, 'i') },
        { email: new RegExp(q, 'i') },
        { mobileNumber: new RegExp(q, 'i') },
      ];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).limit(500).lean();

    const userIds = users.map((u) => u._id);
    const orderCounts = await UserOrder.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: '$userId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(orderCounts.map((r) => [String(r._id), r.count]));

    const enriched = users.map((u) => ({
      ...u,
      ordersCount: countMap.get(String(u._id)) || 0,
    }));

    res.json({ success: true, data: enriched });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const orders = await UserOrder.find({ userId: user._id }).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: { user, orders } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot modify admin account' });
    }

    if (typeof req.body.isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive (boolean) is required' });
    }
    user.isActive = req.body.isActive;
    await user.save();

    const safe = user.toObject();
    delete (safe as { password?: string }).password;
    res.json({ success: true, data: safe, message: user.isActive ? 'Account enabled' : 'Account disabled' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

export default router;
