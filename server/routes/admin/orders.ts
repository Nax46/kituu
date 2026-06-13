import { Router, Response } from 'express';
import mongoose from 'mongoose';
import UserOrder from '../../models/Order';
import connectDB from '../../lib/db';
import { AuthRequest } from '../../middleware/authMiddleware';
import { cancelOrderDocument } from '../../services/cancelOrderService';

const router = Router();

const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'refunded',
];

async function findOrderByParam(idParam: string) {
  const byMongoId = mongoose.Types.ObjectId.isValid(idParam)
    ? await UserOrder.findById(idParam).populate('userId', 'name email mobileNumber')
    : null;
  if (byMongoId) return byMongoId;
  return UserOrder.findOne({
    $or: [{ orderId: idParam }, { orderNumber: idParam }],
  }).populate('userId', 'name email mobileNumber');
}

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const status = req.query.status as string | undefined;
    const q = String(req.query.q || '').trim();
    const filter: Record<string, unknown> = { deletedAt: null };
    if (status && status !== 'all') filter.status = status;
    if (q) {
      filter.$or = [
        { orderId: new RegExp(q, 'i') },
        { orderNumber: new RegExp(q, 'i') },
        { 'shippingAddress.name': new RegExp(q, 'i') },
        { 'shippingAddress.mobile': new RegExp(q, 'i') },
      ];
    }

    const orders = await UserOrder.find(filter)
      .sort({ createdAt: -1 })
      .limit(300)
      .populate('userId', 'name email mobileNumber');

    res.json({ success: true, data: orders });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });
    const order = await findOrderByParam(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const { status } = req.body;
    if (!status || !ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const order = await findOrderByParam(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    order.status = status;
    if (status === 'refunded') order.paymentStatus = 'refunded';
    order.timeline.push({ status, atISO: new Date(), note: 'Updated by admin' });

    if (status === 'delivered') {
      try {
        const { generateInvoiceForOrder } = await import('../../services/orderDocumentService');
        await generateInvoiceForOrder(order);
      } catch (invErr) {
        console.error('Auto invoice generation failed:', invErr);
      }
    }

    await order.save();

    res.json({ success: true, data: order, message: 'Status updated' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/:id/cancel', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const order = await findOrderByParam(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const cancellationReason = String(req.body?.cancellationReason || 'Cancelled by admin').trim();
    try {
      await cancelOrderDocument(order, {
        cancelledBy: 'admin',
        cancellationReason,
        refundStatus: req.body?.refundStatus,
      });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }

    res.json({ success: true, data: order, message: 'Order cancelled' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/:id/refund', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const order = await findOrderByParam(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const refundStatus = req.body?.refundStatus;
    if (!['none', 'pending', 'processed'].includes(refundStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid refund status' });
    }

    order.refundStatus = refundStatus;
    if (refundStatus === 'processed') {
      order.paymentStatus = 'refunded';
      order.status = 'refunded';
    }
    await order.save();

    res.json({ success: true, data: order, message: 'Refund status updated' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

const DELETABLE_STATUSES = new Set(['delivered', 'cancelled', 'refunded']);

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const order = await findOrderByParam(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (order.deletedAt) {
      return res.status(400).json({ success: false, message: 'Order is already deleted' });
    }

    if (!DELETABLE_STATUSES.has(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Only delivered, cancelled, or refunded orders can be deleted',
      });
    }

    order.deletedAt = new Date();
    order.deletedBy = String(req.user?.email || req.user?.id || 'admin');
    await order.save();

    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
