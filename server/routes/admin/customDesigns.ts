import { Router, Response } from 'express';
import CustomDesign from '../../models/CustomDesign';
import connectDB from '../../lib/db';
import { AuthRequest } from '../../middleware/authMiddleware';

const STATUSES = [
  'received',
  'under_review',
  'quoted',
  'approved',
  'in_production',
  'completed',
  'rejected',
];

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const status = req.query.status as string | undefined;
    const filter = status && status !== 'all' ? { status } : {};
    const rows = await CustomDesign.find(filter).sort({ createdAt: -1 }).limit(300);
    res.json({ success: true, data: rows });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });
    const row = await CustomDesign.findById(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Request not found' });
    res.json({ success: true, data: row });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const { status, adminNotes } = req.body;
    if (status && !STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const row = await CustomDesign.findById(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Request not found' });

    if (status) row.status = status;
    if (adminNotes !== undefined) row.adminNotes = String(adminNotes);
    await row.save();

    res.json({ success: true, data: row });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

export default router;
