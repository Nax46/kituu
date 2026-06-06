import { Response, NextFunction } from 'express';
import User from '../models/User';
import { AuthRequest } from './authMiddleware';

export async function requireEmailVerified(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = String(req.user?.id || req.user?._id || req.user?.userId || '');
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const user = await User.findById(userId).select('emailVerified email');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.email && user.emailVerified === false) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before continuing.',
        code: 'EMAIL_NOT_VERIFIED',
        email: user.email,
      });
    }

    next();
  } catch (error) {
    console.error('requireEmailVerified error:', error);
    return res.status(500).json({ success: false, message: 'Verification check failed' });
  }
}
