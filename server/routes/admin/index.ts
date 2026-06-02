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
import orderDocumentsRouter from './orderDocuments';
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

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const [
      orders,
      revenueAgg,
      users,
      products,
      customDesigns,
      monthlySales,
      topProducts,
      topCategories,
    ] = await Promise.all([
      UserOrder.find().select('status totalAmount paymentStatus').lean(),
      UserOrder.aggregate([
        { $match: { paymentStatus: { $in: ['paid', 'refunded'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      User.countDocuments({ role: { $ne: 'admin' }, deletedAt: { $exists: false } }),
      Product.countDocuments({ isActive: true }),
      CustomDesign.countDocuments(),
      UserOrder.aggregate([
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      UserOrder.aggregate([
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            name: { $first: '$items.name' },
            units: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          },
        },
        { $sort: { units: -1 } },
        { $limit: 6 },
      ]),
      UserOrder.aggregate([
        { $unwind: '$items' },
        {
          $lookup: {
            from: 'products',
            localField: 'items.productId',
            foreignField: 'productId',
            as: 'productDoc',
          },
        },
        { $unwind: { path: '$productDoc', preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: { $ifNull: ['$productDoc.category', 'Uncategorized'] },
            units: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          },
        },
        { $sort: { units: -1 } },
        { $limit: 6 },
      ]),
    ]);

    res.json({
      success: true,
      dbConnected: true,
      data: {
        totalOrders: orders.length,
        revenue: revenueAgg[0]?.total || 0,
        pendingOrders: orders.filter((o) => o.status === 'pending').length,
        processingOrders: orders.filter((o) =>
          ['processing', 'confirmed'].includes(o.status),
        ).length,
        shippedOrders: orders.filter((o) =>
          ['shipped', 'out_for_delivery', 'packed'].includes(o.status),
        ).length,
        deliveredOrders: orders.filter((o) => o.status === 'delivered').length,
        cancelledOrders: orders.filter((o) => o.status === 'cancelled').length,
        totalUsers: users,
        totalProducts: products,
        totalCustomers: users,
        customDesignRequests: customDesigns,
        ordersByMonth: monthlySales.map(
          (row: { _id: { year: number; month: number }; orders: number }) => ({
            month: monthNames[row._id.month - 1] || String(row._id.month),
            value: row.orders,
          }),
        ),
        revenueByMonth: monthlySales.map(
          (row: { _id: { year: number; month: number }; revenue: number }) => ({
            month: monthNames[row._id.month - 1] || String(row._id.month),
            value: row.revenue,
          }),
        ),
        topProducts: topProducts.map(
          (row: { _id: number; name: string; units: number; revenue: number }) => ({
            id: row._id,
            name: row.name,
            units: row.units,
            revenue: row.revenue,
          }),
        ),
        topCategories: topCategories.map(
          (row: { _id: string; units: number; revenue: number }) => ({
            category: row._id,
            units: row.units,
            revenue: row.revenue,
          }),
        ),
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(500).json({ success: false, message, dbConnected: false });
  }
});

router.use('/products', productsRouter);
router.use('/orders', orderDocumentsRouter);
router.use('/orders', ordersRouter);
router.use('/users', usersRouter);
router.use('/custom-designs', customDesignsRouter);
router.use('/analytics', analyticsRouter);
router.use('/settings', settingsRouter);
router.use('/notifications', notificationsRouter);

export default router;
