import { Router, Response } from 'express';
import UserOrder from '../../models/Order';
import User from '../../models/User';
import Product from '../../models/Product';
import connectDB from '../../lib/db';
import { AuthRequest } from '../../middleware/authMiddleware';

const router = Router();

router.get('/', async (_req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const [orders, users, products, revenueAgg, monthlySales, categorySales, bestSelling] =
      await Promise.all([
        UserOrder.find().select('status totalAmount paymentStatus createdAt items').lean(),
        User.countDocuments({ role: { $ne: 'admin' } }),
        Product.countDocuments({ isActive: true }),
        UserOrder.aggregate([
          { $match: { paymentStatus: { $in: ['paid', 'refunded'] } } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]),
        UserOrder.aggregate([
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' },
              },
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
              _id: '$items.name',
              units: { $sum: '$items.quantity' },
              revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
            },
          },
          { $sort: { units: -1 } },
          { $limit: 10 },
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
          { $limit: 8 },
        ]),
      ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    res.json({
      success: true,
      data: {
        totalRevenue: revenueAgg[0]?.total || 0,
        totalOrders: orders.length,
        totalUsers: users,
        totalProducts: products,
        pendingOrders: orders.filter((o) => o.status === 'pending').length,
        monthlySales: monthlySales.map((row: { _id: { year: number; month: number }; revenue: number; orders: number }) => ({
          month: monthNames[row._id.month - 1] || String(row._id.month),
          revenue: row.revenue,
          orders: row.orders,
        })),
        categorySales: categorySales.map((row: { _id: string; units: number; revenue: number }) => ({
          category: row._id,
          units: row.units,
          revenue: row.revenue,
        })),
        bestSellingProducts: bestSelling.map(
          (row: { _id: number; name: string; units: number; revenue: number }) => ({
            productId: row._id,
            name: row.name,
            units: row.units,
            revenue: row.revenue,
          }),
        ),
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
