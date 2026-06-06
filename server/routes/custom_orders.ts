import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import connectDB from '../lib/db';
import CustomDesign from '../models/CustomDesign';
import { sendCustomOrderAlertToAdmin, sendCustomOrderConfirmationEmail } from '../lib/resend';
import { notifyAdmin } from '../services/adminNotificationService';
import { verifyToken, AuthRequest } from '../middleware/authMiddleware';
import { requireActiveUser } from '../middleware/requireActiveUser';
import { requireEmailVerified } from '../middleware/requireEmailVerified';

const router = Router();
const uploadsDir = path.resolve(__dirname, '../../uploads/custom-designs');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

function resolveUserId(req: AuthRequest): string {
  return String(req.user?.id || req.user?._id || req.user?.userId || '');
}

function saveBase64Image(imageBase64: string): string {
  const matches = imageBase64.match(/^data:([A-Za-z+/.-]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) return '';
  const type = matches[1];
  const buffer = Buffer.from(matches[2], 'base64');
  const ext = type.split('/')[1] || 'png';
  const filename = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
  const filePath = path.join(uploadsDir, filename);
  fs.writeFileSync(filePath, buffer);
  return `/uploads/custom-designs/${filename}`;
}

async function saveImages(images: unknown): Promise<string[]> {
  const urls: string[] = [];
  const list = Array.isArray(images) ? images : images ? [images] : [];
  for (const item of list) {
    if (typeof item === 'string' && item.startsWith('data:')) {
      const url = saveBase64Image(item);
      if (url) urls.push(url);
    } else if (typeof item === 'string' && item.startsWith('/uploads')) {
      urls.push(item);
    }
  }
  return urls;
}

const protect = [verifyToken, requireActiveUser, requireEmailVerified];

router.post('/', ...protect, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) {
      return res.status(503).json({ success: false, message: 'Database unavailable' });
    }

    const {
      name,
      phone,
      email,
      category,
      budget,
      description,
      deliveryCity,
      expectedDeliveryDate,
      referenceImages,
      imageBase64,
      location,
      size,
      material,
    } = req.body;

    if (!name?.trim() || !phone?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone, and description are required',
      });
    }

    const imageUrls = await saveImages(referenceImages || (imageBase64 ? [imageBase64] : []));
    const primaryImage = imageUrls[0] || '';

    const descParts = [String(description).trim()];
    if (location) descParts.push(`Location: ${location}`);
    if (size) descParts.push(`Size: ${size}`);
    if (material) descParts.push(`Material: ${material}`);

    const row = await CustomDesign.create({
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: email?.trim() || '',
      category: category?.trim() || '',
      budget: budget?.trim() || '',
      description: descParts.join('. '),
      referenceImageUrls: imageUrls,
      referenceImageUrl: primaryImage,
      deliveryCity: deliveryCity?.trim() || location?.trim() || '',
      expectedDeliveryDate: expectedDeliveryDate ? new Date(expectedDeliveryDate) : undefined,
      location: location || '',
      size: size || '',
      material: material || '',
      status: 'received',
      statusHistory: [{ status: 'received', note: 'Request submitted', at: new Date(), by: 'customer' }],
      userId: resolveUserId(req),
    });

    try {
      await sendCustomOrderAlertToAdmin(
        row.name,
        row.phone,
        row.email,
        row.description,
        row.size || row.budget,
      );
      if (row.email) await sendCustomOrderConfirmationEmail(row.name, row.email);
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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    console.error('Custom order error:', error);
    res.status(500).json({ success: false, message });
  }
});

export default router;
