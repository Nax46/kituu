import { Router, Response } from 'express';
import { verifyAdmin } from '../../middleware/verifyAdmin';
import { AuthRequest } from '../../middleware/authMiddleware';
import connectDB from '../../lib/db';
import UserOrder from '../../models/Order';
import User from '../../models/User';
import Product from '../../models/Product';
import CustomDesign from '../../models/CustomDesign';

import authRouter, { handleAdminLogin } from './auth';
import healthRouter from './health';
import productsRouter from './products';
import ordersRouter from './orders';
import usersRouter from './users';
import customDesignsRouter from './customDesigns';
import analyticsRouter from './analytics';
import settingsRouter from './settings';
import notificationsRouter from './notifications';

const router = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.post('/login', handleAdminLogin);

router.use(verifyAdmin);

router.get('/dashboard/stats', async (_req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable', dbConnected: false });

    const [orders, revenueAgg, users, products, customDesigns] = await Promise.all([
      UserOrder.find().select('status totalAmount paymentStatus').lean(),
      UserOrder.aggregate([
        { $match: { paymentStatus: { $in: ['paid', 'refunded'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      User.countDocuments({ role: { $ne: 'admin' } }),
      Product.countDocuments({ isActive: true }),
      CustomDesign.countDocuments(),
    ]);

    res.json({
      success: true,
      dbConnected: true,
      data: {
        totalOrders: orders.length,
        revenue: revenueAgg[0]?.total || 0,
        pendingOrders: orders.filter((o) => o.status === 'pending').length,
        processingOrders: orders.filter((o) =>
          ['processing', 'confirmed', 'packed'].includes(o.status),
        ).length,
        shippedOrders: orders.filter((o) =>
          ['shipped', 'out_for_delivery'].includes(o.status),
        ).length,
        deliveredOrders: orders.filter((o) => o.status === 'delivered').length,
        cancelledOrders: orders.filter((o) => o.status === 'cancelled').length,
        totalUsers: users,
        totalProducts: products,
        customDesignRequests: customDesigns,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message, dbConnected: false });
  }
});

router.use('/products', productsRouter);
router.use('/orders', ordersRouter);
router.use('/users', usersRouter);
router.use('/custom-designs', customDesignsRouter);
router.use('/analytics', analyticsRouter);
router.use('/settings', settingsRouter);
router.use('/notifications', notificationsRouter);

export default router;
