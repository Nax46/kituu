import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import UserOrder from '../models/Order';
import { verifyToken, AuthRequest } from '../middleware/authMiddleware';
import { requireActiveUser } from '../middleware/requireActiveUser';
import { requireEmailVerified } from '../middleware/requireEmailVerified';

const protect = [verifyToken, requireActiveUser, requireEmailVerified];
import connectDB from '../lib/db';
import { createUserNotification } from '../services/notificationService';
import { createCustomerOrder } from '../services/orderService';
import { cancelOrderDocument } from '../services/cancelOrderService';
import { calculateOrderTotals, generateOrderId, initialTimeline } from '../utils/orderHelpers';

const router = Router();

function resolveUserId(req: Request): string {
  const authReq = req as AuthRequest;
  const decoded = authReq.user;
  return String(decoded?.id || decoded?._id || decoded?.userId || '');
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
router.post('/create', ...protect, async (req, res) => {
  const userId = resolveUserId(req);
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const order = await createCustomerOrder({
      userId,
      items: req.body.items,
      paymentMethod: req.body.paymentMethod,
      razorpayOrderId: req.body.razorpayOrderId,
      razorpayPaymentId: req.body.razorpayPaymentId,
      shippingAddress: req.body.shippingAddress,
    });

    res.status(201).json({ success: true, data: order, message: 'Order placed successfully' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    const errName = error instanceof Error ? error.name : 'Error';
    console.error('[orders/create] failed', {
      userId,
      paymentMethod: req.body?.paymentMethod,
      itemCount: Array.isArray(req.body?.items) ? req.body.items.length : 0,
      productIds: Array.isArray(req.body?.items)
        ? req.body.items.map((i: { productId?: number }) => i?.productId)
        : [],
      pincode: req.body?.shippingAddress?.pincode,
      error: message,
      stack: error instanceof Error ? error.stack : undefined,
    });

    const isClientError =
      /address|deliver|cart|invalid|pincode|stock|available|payment method|empty/i.test(message);

    res.status(isClientError ? 400 : 500).json({
      success: false,
      message,
      code: errName === 'ValidationError' ? 'VALIDATION_ERROR' : undefined,
    });
  }
});

// GET /api/orders/my-orders
router.get('/my-orders', ...protect, async (req, res) => {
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
router.get('/tracking/:id', ...protect, async (req, res) => {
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

async function handleCustomerCancel(req: Request, res: Response, idParam: string) {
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
router.patch('/:id/cancel', ...protect, async (req, res) => {
  try {
    await handleCustomerCancel(req, res, req.params.id);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// PUT /api/orders/cancel/:id (legacy)
router.put('/cancel/:id', ...protect, async (req, res) => {
  try {
    await handleCustomerCancel(req, res, req.params.id);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// POST /api/orders/reorder
router.post('/reorder', ...protect, async (req, res) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ success: false, message: 'orderId is required' });

    const source = await findUserOrderForUser(orderId, userId);
    if (!source) return res.status(404).json({ success: false, message: 'Order not found' });

    const newOrderId = generateOrderId();
    const { totalAmount } = await calculateOrderTotals(source.items);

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

// GET /api/orders/public/track/:orderId — public tracking (invoice QR)
router.get('/public/track/:orderId', async (req, res) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const order = await UserOrder.findOne({
      $or: [{ orderId: req.params.orderId }, { orderNumber: req.params.orderId }],
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const deliveredEvent = order.timeline.find((t) => t.status === 'delivered');

    res.json({
      success: true,
      data: {
        orderId: order.orderId,
        status: order.status,
        items: order.items.map((i) => ({
          name: i.name,
          quantity: i.quantity,
          price: i.price,
        })),
        timeline: order.timeline,
        deliveryDate: deliveredEvent?.atISO || null,
        totalAmount: order.totalAmount,
        shippingAddress: {
          city: order.shippingAddress.city,
          state: order.shippingAddress.state,
          pincode: order.shippingAddress.pincode,
        },
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    res.status(500).json({ success: false, message });
  }
});

// GET /api/orders/:id/invoice — customer download (delivered only)
router.get('/:id/invoice', ...protect, async (req, res) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    const order = await findUserOrderForUser(req.params.id, userId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (order.status !== 'delivered') {
      return res.status(403).json({
        success: false,
        message: 'Invoice is available only after your order is delivered',
      });
    }

    const { generateInvoiceForOrder, resolveDocumentAbsoluteUrl } = await import(
      '../services/orderDocumentService'
    );
    await generateInvoiceForOrder(order);

    const abs = resolveDocumentAbsoluteUrl(order.invoiceUrl || '');
    if (!abs) return res.status(404).json({ success: false, message: 'Invoice file not found' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${order.orderId}.pdf"`);
    res.sendFile(abs);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    res.status(500).json({ success: false, message });
  }
});

// GET /api/orders/:id
router.get('/:id', ...protect, async (req, res) => {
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
