import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import connectDB from '../lib/db';
import CustomDesign from '../models/CustomDesign';
import { sendCustomOrderAlertToAdmin, sendCustomOrderConfirmationEmail } from '../lib/resend';
import { notifyAdmin } from '../services/adminNotificationService';

const router = Router();
const uploadsDir = path.resolve(__dirname, '../../uploads/custom-designs');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

router.post('/', async (req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) {
      return res.status(503).json({ success: false, message: 'Database unavailable' });
    }

    const { name, phone, email, location, size, material, imageBase64 } = req.body;
    if (!name?.trim() || !phone?.trim()) {
      return res.status(400).json({ success: false, message: 'Name and phone are required' });
    }

    let referenceImageUrl = '';
    if (imageBase64) {
      const matches = imageBase64.match(/^data:([A-Za-z+/.-]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const type = matches[1];
        const buffer = Buffer.from(matches[2], 'base64');
        const ext = type.split('/')[1] || 'png';
        const filename = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
        const filePath = path.join(uploadsDir, filename);
        fs.writeFileSync(filePath, buffer);
        referenceImageUrl = `/uploads/custom-designs/${filename}`;
      }
    }

    const description = [
      location ? `Location: ${location}` : '',
      material ? `Material: ${material}` : '',
      size ? `Size: ${size}` : '',
    ]
      .filter(Boolean)
      .join('. ');

    const row = await CustomDesign.create({
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: email?.trim() || '',
      location: location || '',
      size: size || '',
      material: material || '',
      description: description || 'Custom design request',
      referenceImageUrl,
      status: 'received',
    });

    try {
      await sendCustomOrderAlertToAdmin(name, phone, email, description, size);
      if (email) await sendCustomOrderConfirmationEmail(name, email);
    } catch (err) {
      console.error('Email sending failed for custom order:', err);
    }

    await notifyAdmin({
      title: 'New custom design request',
      message: `${name} submitted a custom design request`,
      type: 'custom_design',
      href: `/admin/custom-designs`,
      meta: { id: String(row._id) },
    });

    res.status(201).json({ success: true, data: row });
  } catch (error: any) {
    console.error('Custom order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
