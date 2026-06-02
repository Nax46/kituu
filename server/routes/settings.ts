import { Router, Response } from 'express';
import { getOrCreateSettings } from '../models/Settings';
import connectDB from '../lib/db';

const router = Router();

router.get('/', async (_req, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const settings = await getOrCreateSettings();
    res.json({
      success: true,
      data: {
        storeName: settings.storeName,
        contactNumber: settings.contactNumber,
        email: settings.email,
        storeAddress: settings.storeAddress || '',
        shippingCharges: settings.shippingCharges,
        freeShippingThreshold: settings.freeShippingThreshold,
        gstPercent: settings.gstPercent,
        socialLinks: settings.socialLinks,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    res.status(500).json({ success: false, message });
  }
});

export default router;
