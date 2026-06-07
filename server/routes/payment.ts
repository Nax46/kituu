import { Router, Request, Response } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const router = Router();

const getRazorpayKeys = () => ({
  keyId: (process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY || '').trim(),
  keySecret: (process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET || '').trim(),
});

const getRazorpay = () => {
  const { keyId, keySecret } = getRazorpayKeys();
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

const getRazorpayErrorMessage = (error: any) => {
  if (!error) return 'Unable to create payment order';
  const msg =
    error?.error?.description ||
    error?.description ||
    error?.message ||
    'Unable to create payment order';

  if (/authentication failed/i.test(msg)) {
    return 'Razorpay keys are invalid. On Render, set matching RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET from the same Razorpay account.';
  }
  return msg;
};

// Endpoint to create a Razorpay order
router.post('/create-order', async (req: Request, res: Response) => {
  try {
    const razorpay = getRazorpay();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        error: 'Razorpay not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Render environment variables.',
        message: 'Razorpay not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Render environment variables.'
      });
    }

    const amountVal = Number(req.body?.amount);
    const currency = (req.body?.currency || 'INR').toUpperCase();
    const items = Array.isArray(req.body?.items) ? req.body.items : [];

    if (!Number.isFinite(amountVal) || amountVal <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid amount' });
    }

    // Frontend may send paise (e.g. orderTotal * 100) without cart items
    const amountInPaise =
      items.length === 0 && amountVal >= 100 ? Math.round(amountVal) : Math.round(amountVal * 100);
    if (amountInPaise < 100) {
      return res.status(400).json({ success: false, error: 'Minimum order amount is ₹1' });
    }

    const receipt = `oc_${Date.now().toString(36)}`.slice(0, 40);

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency,
      receipt,
    });
    
    if (!order) {
      return res.status(500).json({ success: false, error: 'Failed to create order with Razorpay' });
    }

    const { keyId } = getRazorpayKeys();

    res.status(201).json({
      success: true,
      keyId,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency
      }
    });
  } catch (error: any) {
    console.error('Razorpay Order Creation Error:', error);
    res.status(500).json({
      success: false,
      error: getRazorpayErrorMessage(error),
      message: getRazorpayErrorMessage(error)
    });
  }
});

// Helper for verification logic
const handleVerify = async (req: Request, res: Response) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, error: 'Missing required Razorpay parameters' });
    }

    const { keySecret } = getRazorpayKeys();
    if (!keySecret) {
      return res.status(503).json({ success: false, error: 'Razorpay secret not configured on server' });
    }

    // Create the expected signature
    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    // Compare signatures
    if (generatedSignature === razorpay_signature) {
      res.status(200).json({ success: true, message: 'Payment verified successfully' });
    } else {
      res.status(400).json({ success: false, error: 'Invalid payment signature' });
    }
  } catch (error: any) {
    console.error('Payment Verification Error:', error);
    res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

// Endpoint to verify payment signature (both routes supported)
router.post('/verify', handleVerify);
router.post('/verify-payment', handleVerify);

export default router;
