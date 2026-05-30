import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest } from './authMiddleware';

const JWT_SECRET = process.env.JWT_SECRET || 'canvas_aryan_art_secret_2024_secure';

export interface AdminTokenPayload {
  id: string;
  role: 'admin';
  type: 'admin-panel';
  email: string;
}

/** Only admin-panel JWT from POST /api/admin/login (not customer accounts). */
export const verifyAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Admin authorization required' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as AdminTokenPayload;
    if (decoded.type !== 'admin-panel' || decoded.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access denied' });
    }
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired admin session' });
  }
};
