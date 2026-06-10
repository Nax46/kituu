import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import productsRouter from './routes/products';
import cartRouter from './routes/cart';
import ordersRouter from './routes/orders';
import guestOrdersRouter from './routes/guestOrders';
import addressesRouter from './routes/addresses';
import notificationsRouter from './routes/notifications';
import customOrdersRouter from './routes/custom_orders';
import authRouter from './routes/auth';
import paymentRouter from './routes/payment';
import wishlistRouter from './routes/wishlist';
import userOrdersRouter from './routes/userOrders';
import newsletterRouter from './routes/newsletter';
import contactRouter from './routes/contact';
import adminRouter from './routes/admin/index';
import settingsRouter from './routes/settings';
import stockNotificationsRouter from './routes/stockNotifications';
import locationRouter from './routes/location';
import connectDB from './lib/db';
import { logResendStartupDiagnostics } from './lib/resend';

const envPath = path.resolve(__dirname, '.env');
if (!dotenv.config({ path: envPath }).parsed) {
  dotenv.config();
}

const PORT = Number(process.env.PORT) || 5000;

function logStartupDiagnostics() {
  const hasMongo = Boolean(process.env.MONGO_URI || process.env.MONGODB_URI);
  const hasJwt = Boolean(process.env.JWT_SECRET);
  const hasAdmin = Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
  console.log('--- Server startup ---');
  console.log(`  env file: ${fs.existsSync(envPath) ? envPath : '(not found)'}`);
  console.log(`  PORT: ${PORT}`);
  console.log(`  MONGO_URI: ${hasMongo ? 'configured' : 'MISSING'}`);
  console.log(`  JWT_SECRET: ${hasJwt ? 'configured' : 'fallback dev secret'}`);
  console.log(`  ADMIN credentials: ${hasAdmin ? 'configured' : 'MISSING'}`);
  logResendStartupDiagnostics();
  console.log('----------------------');
}

import { ensureDocumentDirs } from './lib/documentPaths';

logStartupDiagnostics();
ensureDocumentDirs();
void connectDB();

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://localhost:8081',
  'http://127.0.0.1:8081',
  'https://www.oncanvas.in',
  'https://oncanvas.in',
  'https://aryan-sart-production.up.railway.app',
  process.env.CLIENT_URL,
].filter(Boolean) as string[];

function isLocalDevOrigin(origin: string) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

const corsOptions = {
  origin(origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    // Allow any localhost port during local development (Vite may use 8080, 8081, …)
    if (process.env.NODE_ENV !== 'production' && isLocalDevOrigin(origin)) {
      return callback(null, true);
    }
    console.log('CORS blocked origin:', origin);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'x-admin-key'],
  preflightContinue: false,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    timestamp: new Date(),
    mongo: Boolean(process.env.MONGO_URI || process.env.MONGODB_URI),
  });
});

app.use('/api/products', productsRouter);
app.use('/api/cart', cartRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/guest-orders', guestOrdersRouter);
app.use('/api/address', addressesRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/custom-orders', customOrdersRouter);
app.use('/api/auth', authRouter);
app.use('/api/payment', paymentRouter);
app.use('/api/wishlists', wishlistRouter);
app.use('/api/user-orders', userOrdersRouter);
app.use('/api/newsletter', newsletterRouter);
app.use('/api/contact', contactRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/stock-notifications', stockNotificationsRouter);
app.use('/api/location', locationRouter);
app.use('/api/admin', adminRouter);

export default app;

if (!process.env.VERCEL) {
  const server = app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Stop the other process or set PORT in server/.env`);
      process.exit(1);
    }
    console.error('Server error:', err);
    process.exit(1);
  });
}
