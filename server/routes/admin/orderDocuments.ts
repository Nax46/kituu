import { Router, Response } from 'express';
import mongoose from 'mongoose';
import path from 'path';
import UserOrder from '../../models/Order';
import connectDB from '../../lib/db';
import { AuthRequest } from '../../middleware/authMiddleware';
import {
  generateBulkShippingLabelsPdf,
  generateInvoiceForOrder,
  generateShippingLabelForOrder,
  resolveDocumentAbsoluteUrl,
} from '../../services/orderDocumentService';

const router = Router();

async function findOrderByParam(idParam: string) {
  const byMongoId = mongoose.Types.ObjectId.isValid(idParam)
    ? await UserOrder.findById(idParam).populate('userId', 'name email mobileNumber')
    : null;
  if (byMongoId) return byMongoId;
  return UserOrder.findOne({
    $or: [{ orderId: idParam }, { orderNumber: idParam }],
  }).populate('userId', 'name email mobileNumber');
}

function sendPdfFile(res: Response, absPath: string, downloadName: string) {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${downloadName}"`);
  res.sendFile(absPath);
}

router.post('/bulk/shipping-labels', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const orderIds = Array.isArray(req.body?.orderIds) ? req.body.orderIds.map(String) : [];
    if (orderIds.length === 0) {
      return res.status(400).json({ success: false, message: 'orderIds array is required' });
    }

    const buffer = await generateBulkShippingLabelsPdf(orderIds);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="shipping-labels-bulk.pdf"');
    res.send(buffer);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Bulk label generation failed';
    res.status(500).json({ success: false, message });
  }
});

router.post('/:id/invoice/generate', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const order = await findOrderByParam(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const force = Boolean(req.body?.force);
    await generateInvoiceForOrder(order, { force });
    res.json({
      success: true,
      data: {
        invoiceNumber: order.invoiceNumber,
        invoiceUrl: order.invoiceUrl,
        generatedAt: order.documentsGeneratedAt,
      },
      message: 'Invoice generated',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Invoice generation failed';
    res.status(500).json({ success: false, message });
  }
});

router.get('/:id/invoice', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const order = await findOrderByParam(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (!order.invoiceUrl) {
      await generateInvoiceForOrder(order);
    }

    const abs = resolveDocumentAbsoluteUrl(order.invoiceUrl || '');
    if (!abs) return res.status(404).json({ success: false, message: 'Invoice file not found' });

    const download = req.query.download === '1';
    if (download) {
      res.setHeader('Content-Disposition', `attachment; filename="invoice-${order.orderId}.pdf"`);
    }
    sendPdfFile(res, abs, `invoice-${order.orderId}.pdf`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load invoice';
    res.status(500).json({ success: false, message });
  }
});

router.post('/:id/shipping-label/generate', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const order = await findOrderByParam(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const force = Boolean(req.body?.force);
    await generateShippingLabelForOrder(order, { force });
    res.json({
      success: true,
      data: {
        shippingLabelUrl: order.shippingLabelUrl,
        qrCodeData: order.qrCodeData,
        barcodeData: order.barcodeData,
        packageWeight: order.packageWeight,
        packageDimensions: order.packageDimensions,
        generatedAt: order.documentsGeneratedAt,
      },
      message: 'Shipping label generated',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Label generation failed';
    res.status(500).json({ success: false, message });
  }
});

router.get('/:id/shipping-label', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const order = await findOrderByParam(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (!order.shippingLabelUrl) {
      await generateShippingLabelForOrder(order);
    }

    const abs = resolveDocumentAbsoluteUrl(order.shippingLabelUrl || '');
    if (!abs) return res.status(404).json({ success: false, message: 'Shipping label file not found' });

    const download = req.query.download === '1';
    if (download) {
      res.setHeader('Content-Disposition', `attachment; filename="label-${order.orderId}.pdf"`);
    }
    sendPdfFile(res, abs, `label-${order.orderId}.pdf`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load shipping label';
    res.status(500).json({ success: false, message });
  }
});

export default router;
