import { Router, Request, Response } from 'express';
import { lookupPincode, searchLocations, validateAddressForDelivery } from '../services/indiaAddressService';

const router = Router();

router.get('/pincode/:pincode', async (req: Request, res: Response) => {
  try {
    const lookup = await lookupPincode(req.params.pincode);
    if (!lookup) {
      return res.status(404).json({ success: false, message: 'Invalid pincode' });
    }
    res.json({ success: true, data: lookup });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Lookup failed';
    res.status(500).json({ success: false, message });
  }
});

router.get('/search', async (req: Request, res: Response) => {
  try {
    const q = String(req.query.q || '');
    const results = await searchLocations(q);
    res.json({ success: true, data: results });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Search failed';
    res.status(500).json({ success: false, message });
  }
});

router.post('/validate-delivery', async (req: Request, res: Response) => {
  try {
    const pincode = String(req.body.pincode || '');
    const result = await validateAddressForDelivery({ pincode });
    if (!result.valid) {
      return res.status(400).json({ success: false, message: result.message, data: result.lookup });
    }
    res.json({ success: true, data: result.lookup, message: 'Delivery available' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Validation failed';
    res.status(500).json({ success: false, message });
  }
});

export default router;
