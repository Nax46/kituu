import { Request, Response, NextFunction, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'canvas_aryan_art_secret_2024_secure';

export interface AuthRequest extends Request {
  user?: {
    id?: string;
    _id?: string;
    userId?: string;
    email?: string;
    role?: string;
  };
}

export const verifyToken: RequestHandler = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided, authorization denied',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    if (typeof decoded !== 'object' || decoded === null) {
      return res.status(401).json({
        success: false,
        message: 'Token is not valid',
      });
    }

    (req as AuthRequest).user = decoded as AuthRequest['user'];
    next();
  } catch (error) {
    console.error('JWT Verification Error:', error);
    return res.status(401).json({
      success: false,
      message: 'Token is not valid',
    });
  }
};
