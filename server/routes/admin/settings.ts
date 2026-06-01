import { Router, Response } from 'express';
import { getOrCreateSettings } from '../../models/Settings';
import connectDB from '../../lib/db';
import { AuthRequest } from '../../middleware/authMiddleware';

const router = Router();

router.get('/', async (_req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });
    const settings = await getOrCreateSettings();
    res.json({ success: true, data: settings });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const settings = await getOrCreateSettings();
    const body = req.body || {};

    if (body.storeName !== undefined) settings.storeName = String(body.storeName).trim();
    if (body.contactNumber !== undefined) settings.contactNumber = String(body.contactNumber).trim();
    if (body.email !== undefined) settings.email = String(body.email).trim();
    if (body.storeAddress !== undefined) settings.storeAddress = String(body.storeAddress).trim();
    if (body.shippingCharges !== undefined) settings.shippingCharges = Number(body.shippingCharges);
    if (body.freeShippingThreshold !== undefined) {
      settings.freeShippingThreshold = Number(body.freeShippingThreshold);
    }
    if (body.gstPercent !== undefined) settings.gstPercent = Number(body.gstPercent);
    if (body.socialLinks) {
      settings.socialLinks = {
        ...settings.socialLinks,
        ...body.socialLinks,
      };
    }

    await settings.save();
    res.json({ success: true, data: settings, message: 'Settings saved' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

export default router;
