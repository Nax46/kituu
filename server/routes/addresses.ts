import { Router, Response } from 'express';
import mongoose from 'mongoose';
import Address from '../models/Address';
import { verifyToken, AuthRequest } from '../middleware/authMiddleware';
import connectDB from '../lib/db';

const router = Router();

function resolveUserId(req: AuthRequest): string {
  const decoded = req.user as { id?: string; _id?: string; userId?: string };
  return String(decoded.id || decoded._id || decoded.userId || '');
}

async function ensureDb(res: Response) {
  const db = await connectDB();
  if (!db) {
    res.status(503).json({ success: false, message: 'Database unavailable' });
    return false;
  }
  return true;
}

// GET /api/address
router.get('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!(await ensureDb(res))) return;
    const userId = resolveUserId(req);
    const addresses = await Address.find({ userId }).sort({ isDefault: -1, updatedAt: -1 });
    res.json({ success: true, data: addresses });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// POST /api/address
router.post('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!(await ensureDb(res))) return;
    const userId = resolveUserId(req);
    const {
      label,
      name,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      landmark,
      isDefault,
    } = req.body;

    if (!name?.trim() || !phone?.trim() || !addressLine1?.trim() || !city?.trim() || !pincode?.trim()) {
      return res.status(400).json({ success: false, message: 'Missing required address fields' });
    }

    const pin = String(pincode).replace(/\D/g, '').slice(0, 6);
    const { validateAddressForDelivery } = await import('../services/indiaAddressService');
    const deliveryCheck = await validateAddressForDelivery({ pincode: pin, state, city });
    if (!deliveryCheck.valid) {
      return res.status(400).json({ success: false, message: deliveryCheck.message });
    }

    if (isDefault) {
      await Address.updateMany({ userId }, { $set: { isDefault: false } });
    }

    const count = await Address.countDocuments({ userId });
    const address = await Address.create({
      userId,
      label: label?.trim() || 'Home',
      name: name.trim(),
      phone: phone.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2?.trim() || '',
      city: deliveryCheck.lookup?.city || city.trim(),
      state: deliveryCheck.lookup?.state || state?.trim() || '',
      pincode: pin,
      landmark: landmark?.trim() || '',
      isDefault: Boolean(isDefault) || count === 0,
    });

    res.status(201).json({ success: true, data: address });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// PUT /api/address/:id
router.put('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!(await ensureDb(res))) return;
    const userId = resolveUserId(req);
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid address id' });
    }

    const address = await Address.findOne({ _id: req.params.id, userId });
    if (!address) return res.status(404).json({ success: false, message: 'Address not found' });

    const fields = [
      'label',
      'name',
      'phone',
      'addressLine1',
      'addressLine2',
      'city',
      'state',
      'pincode',
      'landmark',
      'isDefault',
    ] as const;

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        (address as any)[field] = req.body[field];
      }
    }

    if (req.body.isDefault) {
      await Address.updateMany({ userId, _id: { $ne: address._id } }, { $set: { isDefault: false } });
      address.isDefault = true;
    }

    if (address.pincode) {
      address.pincode = String(address.pincode).replace(/\D/g, '').slice(0, 6);
      const { validateAddressForDelivery } = await import('../services/indiaAddressService');
      const deliveryCheck = await validateAddressForDelivery({
        pincode: address.pincode,
        state: address.state,
        city: address.city,
      });
      if (!deliveryCheck.valid) {
        return res.status(400).json({ success: false, message: deliveryCheck.message });
      }
      if (deliveryCheck.lookup) {
        address.city = deliveryCheck.lookup.city || address.city;
        address.state = deliveryCheck.lookup.state || address.state;
      }
    }

    await address.save();
    res.json({ success: true, data: address });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

// DELETE /api/address/:id
router.delete('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!(await ensureDb(res))) return;
    const userId = resolveUserId(req);
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid address id' });
    }

    const address = await Address.findOneAndDelete({ _id: req.params.id, userId });
    if (!address) return res.status(404).json({ success: false, message: 'Address not found' });

    if (address.isDefault) {
      const next = await Address.findOne({ userId }).sort({ updatedAt: -1 });
      if (next) {
        next.isDefault = true;
        await next.save();
      }
    }

    res.json({ success: true, message: 'Address deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

export default router;
