import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { verifyToken, AuthRequest } from '../middleware/authMiddleware';
import connectDB from '../lib/db';
import { mapEmailErrorStatus } from '../lib/resend';
import { findUserByLoginId, logLoginDebug, parseLoginIdentifier } from '../lib/authLogin';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'canvas_aryan_art_secret_2024_secure';

const generateToken = (userId: any) => {
  if (!JWT_SECRET) {
    console.error('JWT_SECRET is missing!');
  }
  return jwt.sign({ id: String(userId) }, JWT_SECRET, { expiresIn: '7d' });
};

const resolveUserId = (req: AuthRequest) => {
  const decoded = req.user || {};
  return String(decoded.id || decoded._id || decoded.userId || '');
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[6-9]\d{9}$/;

function normalizeSignupFields(body: Record<string, unknown>) {
  const name = String(body.name || '').trim();
  const password = String(body.password || '').trim();
  const mobileRaw = body.mobileNumber ?? body.phone ?? '';
  const mobileNumber = String(mobileRaw).replace(/\D/g, '').slice(-10) || undefined;
  const emailRaw = String(body.email || '').trim().toLowerCase();
  const email = emailRaw || undefined;
  const usernameRaw = String(body.username || '').trim().toLowerCase();
  const username = usernameRaw || undefined;
  return { name, password, mobileNumber, email, username };
}

function duplicateKeyMessage(error: { keyPattern?: Record<string, unknown> }): string {
  const keys = Object.keys(error.keyPattern || {});
  if (keys.includes('phone') || keys.includes('mobileNumber')) {
    return 'Mobile number already registered';
  }
  if (keys.includes('email')) {
    return 'Email already registered';
  }
  if (keys.includes('username')) {
    return 'Username already taken';
  }
  return 'Account already exists with these details';
}

function validateSignupInput(
  fields: ReturnType<typeof normalizeSignupFields>,
  options: { requireEmail?: boolean } = {},
) {
  const { name, password, mobileNumber, email, username } = fields;

  if (!name || !password) {
    return { ok: false as const, status: 400, message: 'Name and password are required' };
  }

  if (options.requireEmail && !email) {
    return { ok: false as const, status: 400, message: 'Email is required' };
  }

  if (!email && !mobileNumber) {
    return {
      ok: false as const,
      status: 400,
      message: 'Provide an email address or a 10-digit mobile number',
    };
  }

  if (mobileNumber && !MOBILE_REGEX.test(mobileNumber)) {
    return {
      ok: false as const,
      status: 400,
      message: 'Please provide a valid 10-digit Indian mobile number',
    };
  }

  if (email && !EMAIL_REGEX.test(email)) {
    return { ok: false as const, status: 400, message: 'Please provide a valid email address' };
  }

  if (password.length < 8) {
    return { ok: false as const, status: 400, message: 'Password must be at least 8 characters' };
  }

  return { ok: true as const, fields: { name, password, mobileNumber, email, username } };
}

// @route POST /api/auth/send-otp
router.post('/send-otp', async (req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) {
      return res.status(503).json({
        success: false,
        message: 'Database connection unavailable. Please check your MONGO_URI in server/.env.',
      });
    }

    const normalized = normalizeSignupFields(req.body);
    const validation = validateSignupInput(normalized, { requireEmail: true });
    if (!validation.ok) {
      return res.status(validation.status).json({ success: false, message: validation.message });
    }

    const { name, password, mobileNumber, email, username } = validation.fields;

    if (mobileNumber) {
      const existingMobile = await User.findOne({
        $or: [{ mobileNumber }, { phone: mobileNumber }],
      });
      if (existingMobile) {
        return res.status(409).json({ success: false, message: 'Mobile number already registered' });
      }
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        code: 'ALREADY_REGISTERED',
        message: 'Email already registered. Please log in with your email and password.',
      });
    }

    const { createSignupOtp } = await import('../services/otpService');
    const otpResult = await createSignupOtp({ name, email: email!, password, mobileNumber, username });

    return res.status(201).json({
      success: true,
      requiresVerification: true,
      data: { email: otpResult.email, expiresInMinutes: otpResult.expiresInMinutes },
      message: 'Verification code sent to your email',
    });
  } catch (error: unknown) {
    console.error('Send OTP Error:', error);
    const message = error instanceof Error ? error.message : 'Could not send verification code';
    const status = message.includes('already registered') ? 409 : mapEmailErrorStatus(message);
    res.status(status).json({ success: false, message });
  }
});

// @route POST /api/auth/signup
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) {
      return res.status(503).json({ 
        success: false, 
        message: "Database connection unavailable. Please check your MONGO_URI in server/.env." 
      });
    }
    const normalized = normalizeSignupFields(req.body);
    const validation = validateSignupInput(normalized);
    if (!validation.ok) {
      return res.status(validation.status).json({ success: false, message: validation.message });
    }

    const { name, password, mobileNumber, email, username } = validation.fields;

    if (mobileNumber) {
      const existingMobile = await User.findOne({
        $or: [{ mobileNumber }, { phone: mobileNumber }],
      });
      if (existingMobile) {
        return res.status(409).json({ success: false, message: "Mobile number already registered" });
      }
    }

    if (email) {
      const existingEmail = await User.findOne({ email });
      if (existingEmail) {
        return res.status(409).json({
          success: false,
          code: 'ALREADY_REGISTERED',
          message: 'Email already registered. Please log in with your email and password.',
        });
      }

      const { createSignupOtp } = await import('../services/otpService');
      const otpResult = await createSignupOtp({ name, email, password, mobileNumber, username });
      return res.status(201).json({
        success: true,
        requiresVerification: true,
        data: { email: otpResult.email, expiresInMinutes: otpResult.expiresInMinutes },
        message: 'Verification code sent to your email',
      });
    }

    const user = new User({
      name,
      password,
      ...(mobileNumber ? { mobileNumber, phone: mobileNumber } : {}),
      ...(username ? { username } : {}),
      emailVerified: true,
      verifiedAt: new Date(),
    });

    await user.save();

    const { notifyAdmin } = await import('../services/adminNotificationService');
    await notifyAdmin({
      title: 'New user registered',
      message: `${user.name} joined OnCanvas`,
      type: 'new_user',
      href: '/admin/users',
      meta: { userId: String(user._id) },
    });

    const token = generateToken(user._id);

    const userObj = user.toObject();
    delete userObj.password;

    res.status(201).json({
      success: true,
      data: {
        user: userObj,
        token
      },
      message: "Registration successful"
    });
  } catch (error: any) {
    console.error('Signup Error:', error);
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: duplicateKeyMessage(error) });
    }
    const message = error.message || 'Internal server error';
    const status = message.includes('already registered') ? 409 : mapEmailErrorStatus(message);
    res.status(status).json({ success: false, message });
  }
});

// @route POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) {
      return res.status(503).json({ 
        success: false, 
        message: "Database connection unavailable. Please check your MONGO_URI in server/.env." 
      });
    }
    
    let { loginId, mobileNumber: mNum, password: pWord } = req.body;
    const loginIdentifier = String(loginId || mNum || '').trim();
    const password = String(pWord || '').trim();
    const parsed = parseLoginIdentifier(loginIdentifier);

    if (!loginIdentifier || !password) {
      return res.status(400).json({
        success: false,
        code: 'MISSING_CREDENTIALS',
        message: 'Please provide email, username, mobile, and password',
      });
    }

    if (!parsed) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_LOGIN_ID',
        message: 'Enter a valid email, username, or 10-digit mobile number',
      });
    }

    const user = await findUserByLoginId(loginIdentifier);
    const storedHash = user?.password;
    const hashExists = Boolean(storedHash);
    const hashIsBcrypt = Boolean(storedHash && /^\$2[aby]\$\d{2}\$/.test(storedHash));

    logLoginDebug({
      identifierReceived: loginIdentifier,
      emailReceived: parsed.kind === 'email' ? parsed.value : undefined,
      usernameReceived: parsed.kind === 'username' ? parsed.value : undefined,
      mobileReceived: parsed.kind === 'mobile' ? parsed.value : undefined,
      loginKind: parsed.kind,
      userFound: Boolean(user),
      matchedUserId: user ? String(user._id) : undefined,
      userRole: user?.role,
      storedPasswordHashExists: hashExists,
      storedPasswordIsBcrypt: hashIsBcrypt,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        code: 'USER_NOT_FOUND',
        message: 'No account found with this email, username, or mobile number',
      });
    }

    const isMatch = await user.comparePassword(password);

    logLoginDebug({
      identifierReceived: loginIdentifier,
      emailReceived: user.email,
      usernameReceived: user.username,
      matchedUserId: String(user._id),
      userFound: true,
      userRole: user.role,
      storedPasswordHashExists: hashExists,
      bcryptCompareResult: isMatch,
    });

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        code: 'PASSWORD_MISMATCH',
        message: 'Password does not match our records',
      });
    }

    if (user.deletedAt) {
      return res.status(403).json({ success: false, message: 'This account has been removed' });
    }
    if (user.isBanned) {
      return res.status(403).json({
        success: false,
        message: user.banReason || 'Your account has been banned. Contact support.',
      });
    }
    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated' });
    }

    if (user.email && user.emailVerified === false) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in.',
        code: 'EMAIL_NOT_VERIFIED',
        email: user.email,
      });
    }

    // Migrate legacy plain-text password to bcrypt hash
    if (user.password && !/^\$2[aby]\$\d{2}\$/.test(user.password)) {
      user.password = password;
      await user.save();
    }

    let token: string;
    try {
      token = generateToken(user._id);
    } catch (jwtErr) {
      console.error('JWT generation failed:', jwtErr);
      return res.status(500).json({
        success: false,
        code: 'JWT_FAILURE',
        message: 'Login succeeded but session token could not be created. Check JWT_SECRET.',
      });
    }

    logLoginDebug({
      emailReceived: user.email,
      userFound: true,
      userRole: user.role,
      bcryptCompareResult: true,
      jwtGenerated: true,
    });

    try {
      const { recordUserLogin } = await import('../lib/loginHistory');
      await recordUserLogin(String(user._id), req);
    } catch (logErr) {
      console.error('Login history error:', logErr);
    }

    // Remove password from response
    const userObj = user.toObject();
    delete userObj.password;

    res.status(200).json({
      success: true,
      data: {
        user: userObj,
        token
      },
      message: "Login successful"
    });
  } catch (error: any) {
    console.error('Login Error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || "Internal server error" 
    });
  }
});

const formatUserResponse = (user: any) => {
  const userObj = user.toObject ? user.toObject() : user;
  delete userObj.password;
  return {
    ...userObj,
    id: userObj._id?.toString() || userObj.id,
  };
};

// @route GET /api/auth/me
router.get('/me', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) {
      return res.status(503).json({ 
        success: false, 
        message: "Database connection unavailable. Please check your MONGO_URI in server/.env." 
      });
    }
    const userId = resolveUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Invalid token payload' });
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      data: formatUserResponse(user),
      message: "User profile fetched"
    });
  } catch (error: any) {
    console.error('Fetch Me Error:', error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// @route PATCH /api/auth/profile
router.patch('/profile', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) {
      return res.status(503).json({ success: false, message: 'Database unavailable' });
    }

    const userId = resolveUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Invalid token. Please log in again.' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, email, profile } = req.body;

    if (name?.trim()) user.name = name.trim();
    if (email !== undefined) {
      const trimmedEmail = email?.trim().toLowerCase() || '';
      const currentEmail = (user.email || '').trim().toLowerCase();
      if (trimmedEmail && trimmedEmail !== currentEmail) {
        return res.status(400).json({
          success: false,
          code: 'EMAIL_CHANGE_REQUIRES_OTP',
          message: 'Email changes require verification. Use the email change flow with OTP.',
        });
      }
    }

    if (profile) {
      if (profile.avatar !== undefined) user.profile.avatar = profile.avatar;
      if (profile.address !== undefined) user.profile.address = profile.address.trim();
      if (profile.city !== undefined) user.profile.city = profile.city.trim();
      if (profile.state !== undefined) user.profile.state = profile.state.trim();
      if (profile.pincode !== undefined) {
        const pin = profile.pincode.replace(/\D/g, '').slice(0, 6);
        if (pin && pin.length !== 6) {
          return res.status(400).json({ success: false, message: 'Pincode must be 6 digits' });
        }
        user.profile.pincode = pin;
      }
      if (profile.landmark !== undefined) user.profile.landmark = profile.landmark.trim();
    }

    await user.save();

    res.json({
      success: true,
      data: formatUserResponse(user),
      message: 'Profile updated successfully',
    });
  } catch (error: any) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
});

const changePasswordHandler = async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) {
      return res.status(503).json({ success: false, message: 'Database unavailable' });
    }

    const userId = resolveUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Invalid token. Please log in again.' });
    }

    const currentPassword = String(req.body.currentPassword || '').trim();
    const newPassword = String(req.body.newPassword || '').trim();

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new password are required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters' });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({ success: false, message: 'New password must be different from current password' });
    }

    const user = await User.findById(userId).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!user.password) {
      return res.status(500).json({
        success: false,
        message: 'Password record missing. Please contact support.',
      });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error: any) {
    console.error('Change password error:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid user session. Please log in again.' });
    }

    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
};

// @route PUT /api/auth/password
router.put('/password', verifyToken, changePasswordHandler);

// @route POST /api/auth/change-password (alias for clients that block PUT)
router.post('/change-password', verifyToken, changePasswordHandler);

router.post('/verify-otp', async (req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '');
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP are required' });
    }

    const { verifySignupOtp } = await import('../services/otpService');
    const user = await verifySignupOtp(email, otp);
    const token = generateToken(user._id);

    const { notifyAdmin } = await import('../services/adminNotificationService');
    await notifyAdmin({
      title: 'New user registered',
      message: `${user.name} joined OnCanvas`,
      type: 'new_user',
      href: '/admin/users',
      meta: { userId: String(user._id) },
    });

    const userObj = user.toObject();
    delete userObj.password;

    res.status(201).json({
      success: true,
      data: { user: formatUserResponse(userObj), token },
      message: 'Email verified successfully',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Verification failed';
    const status = message.includes('expired') || message.includes('Incorrect') ? 400 : 500;
    res.status(status).json({ success: false, message });
  }
});

router.post('/request-email-change', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Invalid token. Please log in again.' });
    }

    const user = await User.findById(userId);
    if (!user || !user.email) {
      return res.status(400).json({ success: false, message: 'No email on file for this account' });
    }

    const newEmail = String(req.body.newEmail || '').trim();
    if (!newEmail) {
      return res.status(400).json({ success: false, message: 'New email is required' });
    }

    const { createEmailChangeOtp } = await import('../services/otpService');
    const result = await createEmailChangeOtp(userId, user.email, newEmail);

    res.json({
      success: true,
      data: {
        email: result.email,
        newEmail: result.newEmail,
        expiresInMinutes: result.expiresInMinutes,
      },
      message: 'Verification code sent to your current email',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Could not start email change';
    const status = message.includes('already in use') ? 409 : 400;
    res.status(status).json({ success: false, message });
  }
});

router.post('/verify-email-change', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Invalid token. Please log in again.' });
    }

    const otp = String(req.body.otp || '');
    if (!otp) {
      return res.status(400).json({ success: false, message: 'OTP is required' });
    }

    const { verifyEmailChangeOtp } = await import('../services/otpService');
    const user = await verifyEmailChangeOtp(userId, otp);

    res.json({
      success: true,
      data: formatUserResponse(user),
      message: 'Email updated successfully',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Verification failed';
    const status =
      message.includes('expired') || message.includes('Incorrect') || message.includes('pending')
        ? 400
        : 500;
    res.status(status).json({ success: false, message });
  }
});

router.post('/resend-email-change-otp', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const userId = resolveUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Invalid token. Please log in again.' });
    }

    const { resendEmailChangeOtp } = await import('../services/otpService');
    const result = await resendEmailChangeOtp(userId);

    res.json({
      success: true,
      data: result,
      message: 'A new verification code has been sent to your current email',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Could not resend OTP';
    res.status(400).json({ success: false, message });
  }
});

router.post('/resend-otp', async (req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const { resendSignupOtp } = await import('../services/otpService');
    const result = await resendSignupOtp(email);
    res.json({
      success: true,
      data: result,
      message: 'A new verification code has been sent',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Could not resend OTP';
    const status = message.includes('No pending verification') ? 400 : mapEmailErrorStatus(message);
    res.status(status).json({ success: false, message });
  }
});

export default router;
