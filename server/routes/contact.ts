import { Router, Request, Response } from 'express';
import connectDB from '../lib/db';
import ContactMessage from '../models/ContactMessage';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) {
      return res.status(503).json({ success: false, message: 'Database unavailable' });
    }

    const { name, email, phone, message } = req.body;
    if (!name?.trim() || !message?.trim()) {
      return res.status(400).json({ success: false, message: 'Name and message are required' });
    }

    await ContactMessage.create({
      name: String(name).trim(),
      email: email ? String(email).trim() : undefined,
      phone: phone ? String(phone).trim() : undefined,
      message: String(message).trim(),
    });

    res.status(201).json({ success: true, message: 'Message received. We will reply within 24 hours.' });
  } catch (error: unknown) {
    console.error('Contact message error:', error);
    res.status(500).json({ success: false, message: 'Could not send message' });
  }
});

export default router;
