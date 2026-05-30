import { Router, Response } from 'express';
import mongoose from 'mongoose';
import UserOrder from '../models/Order';
import { verifyToken, AuthRequest } from '../middleware/authMiddleware';
import connectDB from '../lib/db';
import { createUserNotification } from '../services/notificationService';
import { createCustomerOrder } from '../services/orderService';
import { cancelOrderDocument } from '../services/cancelOrderService';
import { calculateOrderTotals, generateOrderId, initialTimeline } from '../utils/orderHelpers';

const router = Router();

function resolveUserId(req: AuthRequest): string {
  const decoded = req.user as { id?: string; _id?: string; userId?: string };
  return String(decoded.id || decoded._id || decoded.userId || '');
}

async function findUserOrderForUser(idParam: string, userId: string) {
  const byMongoId = mongoose.Types.ObjectId.isValid(idParam)
    ? await UserOrder.findOne({ _id: idParam, userId })
    : null;
  if (byMongoId) return byMongoId;

  return UserOrder.findOne({
    userId,
    $or: [{ orderId: idParam }, { orderNumber: idParam }],
  });
}

// POST /api/orders/create
router.post('/create', verifyToken, async (req: AuthRequest, res: Response) => {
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
    console.error('Create order error:', error);
    const status =
      error.message?.includes('address') || error.message?.includes('Cart') || error.message?.includes('Invalid')
        ? 400
        : 500;
    res.status(status).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// GET /api/orders/my-orders
router.get('/my-orders', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    const orders = await UserOrder.find({ userId }).sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: orders });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// GET /api/orders/tracking/:id
router.get('/tracking/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    const order = await findUserOrderForUser(req.params.id, userId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    res.json({
      success: true,
      data: {
        orderId: order.orderId,
        status: order.status,
        trackingId: order.trackingId,
        courierPartner: order.courierPartner,
        estimatedDelivery: order.estimatedDelivery,
        timeline: order.timeline,
        shippingAddress: order.shippingAddress,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

async function handleCustomerCancel(req: AuthRequest, res: Response, idParam: string) {
  const db = await connectDB();
  if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

  const userId = resolveUserId(req);
  const order = await findUserOrderForUser(idParam, userId);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

  const cancellationReason = String(req.body?.cancellationReason || '').trim();
  if (!cancellationReason) {
    return res.status(400).json({ success: false, message: 'Cancellation reason is required' });
  }

  try {
    await cancelOrderDocument(order, {
      cancelledBy: 'customer',
      cancellationReason,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message || 'Cannot cancel order' });
  }

  await createUserNotification({
    userId,
    title: 'Order cancelled',
    message: `Order ${order.orderId} was cancelled.`,
    type: 'order',
    href: `/account?tab=orders&orderId=${order.orderId}`,
  });

  return res.json({ success: true, data: order, message: 'Order cancelled' });
}

// PATCH /api/orders/:id/cancel
router.patch('/:id/cancel', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await handleCustomerCancel(req, res, req.params.id);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// PUT /api/orders/cancel/:id (legacy)
router.put('/cancel/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await handleCustomerCancel(req, res, req.params.id);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// POST /api/orders/reorder
router.post('/reorder', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ success: false, message: 'orderId is required' });

    const source = await findUserOrderForUser(orderId, userId);
    if (!source) return res.status(404).json({ success: false, message: 'Order not found' });

    const newOrderId = generateOrderId();
    const { totalAmount } = calculateOrderTotals(source.items);

    const reorder = await UserOrder.create({
      userId,
      orderId: newOrderId,
      orderNumber: newOrderId,
      items: source.items,
      totalAmount,
      status: 'pending',
      paymentMethod: source.paymentMethod,
      paymentStatus: 'pending',
      shippingAddress: source.shippingAddress,
      timeline: initialTimeline('pending', 'Reorder created'),
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    });

    res.status(201).json({ success: true, data: reorder, message: 'Reorder created' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// GET /api/orders/:id
router.get('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    const order = await findUserOrderForUser(req.params.id, userId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    res.json({ success: true, data: order });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

export default router;
