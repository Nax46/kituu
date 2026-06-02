import { Response, NextFunction } from 'express';
import User from '../models/User';
import { AuthRequest } from './authMiddleware';

export async function requireActiveUser(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const decoded = req.user || {};
    const userId = String(decoded.id || decoded._id || decoded.userId || '');
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const user = await User.findById(userId).select('isActive isBanned banReason deletedAt role');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    if (user.role === 'admin') return next();

    if (user.deletedAt) {
      return res.status(403).json({ success: false, message: 'This account has been removed' });
    }
    if (user.isBanned) {
      return res.status(403).json({
        success: false,
        message: user.banReason || 'Your account has been banned',
      });
    }
    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated' });
    }

    next();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Authorization failed';
    res.status(500).json({ success: false, message });
  }
}
