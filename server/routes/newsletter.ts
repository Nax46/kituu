import { Router, Request, Response } from 'express';
import connectDB from '../lib/db';
import Newsletter from '../models/Newsletter';

const router = Router();

router.post('/subscribe', async (req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) {
      return res.status(503).json({ success: false, message: 'Database unavailable' });
    }

    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Valid email required' });
    }

    const existing = await Newsletter.findOne({ email });
    if (existing) {
      return res.json({ success: true, message: 'You are already subscribed' });
    }

    await Newsletter.create({ email });
    res.status(201).json({ success: true, message: 'Subscribed successfully' });
  } catch (error: unknown) {
    console.error('Newsletter subscribe error:', error);
    res.status(500).json({ success: false, message: 'Could not subscribe' });
  }
});

export default router;
