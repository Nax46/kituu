import { Router, Response } from 'express';
import mongoose from 'mongoose';
import UserOrder from '../models/Order';
import { verifyToken, AuthRequest } from '../middleware/authMiddleware';
import { requireActiveUser } from '../middleware/requireActiveUser';
import { requireEmailVerified } from '../middleware/requireEmailVerified';
import connectDB from '../lib/db';
import { createCustomerOrder } from '../services/orderService';

const router = Router();
const protect = [verifyToken, requireActiveUser, requireEmailVerified];

function resolveUserId(req: AuthRequest): string {
  const decoded = req.user as { id?: string; _id?: string; userId?: string };
  return String(decoded.id || decoded._id || decoded.userId || '');
}

router.post('/', ...protect, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const order = await createCustomerOrder({
      userId: resolveUserId(req),
      items: req.body.items,
      paymentMethod: req.body.paymentMethod,
      razorpayOrderId: req.body.razorpayOrderId,
      razorpayPaymentId: req.body.razorpayPaymentId,
      shippingAddress: req.body.shippingAddress,
    });

    res.status(201).json({ success: true, data: order, message: 'Order placed successfully' });
  } catch (error: any) {
    const status = error.message?.includes('address') || error.message?.includes('Cart') ? 400 : 500;
    res.status(status).json({ success: false, message: error.message || 'Internal server error' });
  }
});

router.get('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const orders = await UserOrder.find({ userId: resolveUserId(req) })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, data: orders });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

router.get('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    const idParam = req.params.id;

    const order = mongoose.Types.ObjectId.isValid(idParam)
      ? await UserOrder.findOne({ _id: idParam, userId })
      : await UserOrder.findOne({
          userId,
          $or: [{ orderId: idParam }, { orderNumber: idParam }],
        });

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

export default router;
