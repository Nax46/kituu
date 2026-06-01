import { Router, Response } from 'express';
import User from '../../models/User';
import UserOrder from '../../models/Order';
import WishlistCollection from '../../models/Wishlist';
import CustomDesign from '../../models/CustomDesign';
import Address from '../../models/Address';
import LoginHistory from '../../models/LoginHistory';
import connectDB from '../../lib/db';
import { AuthRequest } from '../../middleware/authMiddleware';

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const q = String(req.query.q || '').trim();
    const filter: Record<string, unknown> = { role: { $ne: 'admin' }, deletedAt: { $exists: false } };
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
      { $group: { _id: '$userId', count: { $sum: 1 }, spend: { $sum: '$totalAmount' } } },
    ]);
    const statsMap = new Map(
      orderCounts.map((r) => [String(r._id), { count: r.count, spend: r.spend }]),
    );

    const enriched = users.map((u) => {
      const stats = statsMap.get(String(u._id));
      return {
        ...u,
        ordersCount: stats?.count || 0,
        totalSpend: stats?.spend || 0,
      };
    });

    res.json({ success: true, data: enriched });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(500).json({ success: false, message });
  }
});

router.get('/:id/profile', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const user = await User.findById(req.params.id).select('-password');
    if (!user || user.role === 'admin') {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userId = user._id;
    const designFilter: Record<string, unknown>[] = [];
    if (user.email) designFilter.push({ email: user.email });
    if (user.mobileNumber) designFilter.push({ phone: user.mobileNumber });

    const [orders, wishlists, addresses, customDesigns, loginHistory, loginCount] = await Promise.all([
      UserOrder.find({ userId }).sort({ createdAt: -1 }).limit(100).lean(),
      WishlistCollection.find({ userId }).lean(),
      Address.find({ userId }).lean(),
      designFilter.length
        ? CustomDesign.find({ $or: designFilter }).sort({ createdAt: -1 }).limit(50).lean()
        : Promise.resolve([]),
      LoginHistory.find({ userId }).sort({ loginTime: -1 }).limit(10).lean(),
      LoginHistory.countDocuments({ userId }),
    ]);

    const paidOrders = orders.filter((o) => o.paymentStatus === 'paid' || o.paymentStatus === 'refunded');
    const totalSpend = paidOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const wishlistItems = wishlists.flatMap((w) => w.items || []);

    res.json({
      success: true,
      data: {
        user: user.toObject(),
        analytics: {
          totalOrders: orders.length,
          totalSpend,
          averageOrderValue: orders.length ? Math.round(totalSpend / orders.length) : 0,
          lifetimeValue: totalSpend,
          wishlistCount: wishlistItems.length,
          loginCount: user.loginCount ?? loginCount,
        },
        orders,
        activeOrders: orders.filter((o) =>
          !['delivered', 'cancelled', 'refunded'].includes(o.status),
        ),
        wishlists,
        addresses,
        customDesigns,
        loginHistory,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(500).json({ success: false, message });
  }
});

router.get('/:id/logins', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const logins = await LoginHistory.find({ userId: req.params.id })
      .sort({ loginTime: -1 })
      .limit(limit)
      .lean();
    const total = await LoginHistory.countDocuments({ userId: req.params.id });

    res.json({ success: true, data: { logins, total } });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(500).json({ success: false, message });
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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(500).json({ success: false, message });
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
    if (req.body.isActive) user.isBanned = false;
    await user.save();

    const safe = user.toObject();
    delete (safe as { password?: string }).password;
    res.json({
      success: true,
      data: safe,
      message: user.isActive ? 'Account reactivated' : 'Account deactivated',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(400).json({ success: false, message });
  }
});

router.patch('/:id/ban', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const ban = req.body.ban !== false;
    user.isBanned = ban;
    user.isActive = !ban;
    if (ban) {
      user.banReason = String(req.body.banReason || 'Banned by administrator').trim();
      user.bannedAt = new Date();
      const admin = req.user as { email?: string } | undefined;
      user.bannedBy = String(admin?.email || 'admin');
    } else {
      user.banReason = '';
      user.bannedAt = undefined;
      user.bannedBy = '';
    }
    await user.save();

    const safe = user.toObject();
    delete (safe as { password?: string }).password;
    res.json({
      success: true,
      data: safe,
      message: ban ? 'User banned' : 'Ban removed',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(400).json({ success: false, message });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.deletedAt = new Date();
    user.isActive = false;
    user.isBanned = false;
    await user.save();

    res.json({ success: true, message: 'User soft-deleted' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(400).json({ success: false, message });
  }
});

export default router;
