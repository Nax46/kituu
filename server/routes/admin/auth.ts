import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { AdminTokenPayload } from '../../middleware/verifyAdmin';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'canvas_aryan_art_secret_2024_secure';

export function handleAdminLogin(req: Request, res: Response) {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';

  if (!adminEmail || !adminPassword) {
    return res.status(503).json({
      success: false,
      message: 'Admin credentials are not configured on the server (ADMIN_EMAIL, ADMIN_PASSWORD)',
    });
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '').trim();
  const configuredPassword = adminPassword.trim();

  // Temporary debug — remove after verifying Render ADMIN_EMAIL / ADMIN_PASSWORD
  console.log('[admin-login-debug]', {
    emailReceived: email,
    userFound: email === adminEmail,
    passwordMatch: email === adminEmail && password === configuredPassword,
    roleCheck: email === adminEmail && password === configuredPassword,
    envConfigured: Boolean(adminEmail && configuredPassword),
    note: 'Admin login uses ADMIN_EMAIL/ADMIN_PASSWORD env vars, not MongoDB users',
  });

  if (email !== adminEmail || password !== configuredPassword) {
    return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
  }

  const payload: AdminTokenPayload = {
    id: 'admin',
    role: 'admin',
    type: 'admin-panel',
    email: adminEmail,
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '12h' });

  res.json({
    success: true,
    data: {
      token,
      admin: { email: adminEmail, role: 'admin' },
    },
    message: 'Admin login successful',
  });
}

router.post('/login', handleAdminLogin);

router.get('/me', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as AdminTokenPayload;
    if (decoded.type !== 'admin-panel') {
      return res.status(403).json({ success: false, message: 'Invalid admin session' });
    }
    return res.json({ success: true, data: { email: decoded.email, role: 'admin' } });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired session' });
  }
});

export default router;
