import { Router, Response } from 'express';
import CustomDesign, { type CustomDesignStatus } from '../../models/CustomDesign';
import connectDB from '../../lib/db';
import { AuthRequest } from '../../middleware/authMiddleware';
import {
  sendCustomOrderStatusEmail,
  sendCustomQuotationEmail,
} from '../../lib/resend';
import { createUserNotification } from '../../services/notificationService';

const STATUSES: CustomDesignStatus[] = [
  'received',
  'under_review',
  'quotation_sent',
  'approved',
  'in_production',
  'ready',
  'shipped',
  'delivered',
  'cancelled',
];

const STATUS_LABELS: Record<string, string> = {
  received: 'Received',
  under_review: 'Under Review',
  quotation_sent: 'Quotation Sent',
  approved: 'Approved',
  in_production: 'In Production',
  ready: 'Ready',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const status = req.query.status as string | undefined;
    const filter = status && status !== 'all' ? { status } : {};
    const rows = await CustomDesign.find(filter).sort({ createdAt: -1 }).limit(300);
    res.json({ success: true, data: rows });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(500).json({ success: false, message });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });
    const row = await CustomDesign.findById(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Request not found' });
    res.json({ success: true, data: row });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(500).json({ success: false, message });
  }
});

router.patch('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const row = await CustomDesign.findById(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Request not found' });

    const { status, adminNotes, quotation, notifyCustomer } = req.body;
    const previousStatus = row.status;

    if (status) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status' });
      }
      row.status = status;
      row.statusHistory.push({
        status,
        note: adminNotes || `Status updated to ${STATUS_LABELS[status] || status}`,
        at: new Date(),
        by: 'admin',
      });
    }

    if (adminNotes !== undefined) row.adminNotes = String(adminNotes);

    if (quotation) {
      row.quotationData = {
        amount: Number(quotation.amount) || 0,
        currency: quotation.currency || 'INR',
        validUntil: quotation.validUntil ? new Date(quotation.validUntil) : undefined,
        summary: quotation.summary || '',
        sentAt: new Date(),
      };
      if (!status) {
        row.status = 'quotation_sent';
        row.statusHistory.push({
          status: 'quotation_sent',
          note: 'Quotation sent to customer',
          at: new Date(),
          by: 'admin',
        });
      }
    }

    await row.save();

    const shouldNotify = notifyCustomer !== false;
    if (shouldNotify && row.email) {
      if (quotation && row.quotationData?.amount) {
        await sendCustomQuotationEmail(
          row.email,
          row.name,
          row.quotationData.amount,
          row.quotationData.summary || 'Please find your custom order quotation below.',
          row.quotationData.validUntil?.toLocaleDateString('en-IN'),
        );
      } else if (status && status !== previousStatus) {
        await sendCustomOrderStatusEmail(
          row.email,
          row.name,
          STATUS_LABELS[status] || status,
          adminNotes || `Your custom order status is now: ${STATUS_LABELS[status] || status}.`,
        );
      }
    }

    if (row.userId && status && status !== previousStatus) {
      await createUserNotification({
        userId: String(row.userId),
        title: 'Custom order update',
        message: `Your request is now: ${STATUS_LABELS[status] || status}`,
        type: 'order',
        href: '/account?tab=custom',
      });
    }

    res.json({ success: true, data: row });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Update failed';
    res.status(400).json({ success: false, message });
  }
});

router.patch('/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const row = await CustomDesign.findById(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Request not found' });

    const { status, adminNotes, quotation, notifyCustomer } = req.body;
    const previousStatus = row.status;

    if (status) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status' });
      }
      row.status = status;
      row.statusHistory.push({
        status,
        note: adminNotes || `Status updated to ${STATUS_LABELS[status] || status}`,
        at: new Date(),
        by: 'admin',
      });
    }

    if (adminNotes !== undefined) row.adminNotes = String(adminNotes);

    if (quotation) {
      row.quotationData = {
        amount: Number(quotation.amount) || 0,
        currency: quotation.currency || 'INR',
        validUntil: quotation.validUntil ? new Date(quotation.validUntil) : undefined,
        summary: quotation.summary || '',
        sentAt: new Date(),
      };
      if (!status) {
        row.status = 'quotation_sent';
        row.statusHistory.push({
          status: 'quotation_sent',
          note: 'Quotation sent to customer',
          at: new Date(),
          by: 'admin',
        });
      }
    }

    await row.save();

    const shouldNotify = notifyCustomer !== false;
    if (shouldNotify && row.email) {
      if (quotation && row.quotationData?.amount) {
        await sendCustomQuotationEmail(
          row.email,
          row.name,
          row.quotationData.amount,
          row.quotationData.summary || 'Please find your custom order quotation below.',
          row.quotationData.validUntil?.toLocaleDateString('en-IN'),
        );
      } else if (status && status !== previousStatus) {
        await sendCustomOrderStatusEmail(
          row.email,
          row.name,
          STATUS_LABELS[status] || status,
          adminNotes || `Your custom order status is now: ${STATUS_LABELS[status] || status}.`,
        );
      }
    }

    if (row.userId && status && status !== previousStatus) {
      await createUserNotification({
        userId: String(row.userId),
        title: 'Custom order update',
        message: `Your request is now: ${STATUS_LABELS[status] || status}`,
        type: 'order',
        href: '/account?tab=custom',
      });
    }

    res.json({ success: true, data: row });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Update failed';
    res.status(400).json({ success: false, message });
  }
});

export default router;
