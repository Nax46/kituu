import { Resend } from 'resend';
import {
  backInStockHtml,
  customOrderUpdateHtml,
  luxuryEmailShell,
  otpEmailHtml,
  quotationEmailHtml,
} from './emailTemplates';

const DEFAULT_FROM_EMAIL = 'orders@canvasbundi.in';

export function getResendApiKey(): string {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    throw new Error(
      'RESEND_API_KEY is not configured. Add it to server/.env (local) or Render environment (production).',
    );
  }
  return key;
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function getFromEmail(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
}

export function logResendStartupDiagnostics(): void {
  const hasKey = isResendConfigured();
  const fromEmail = getFromEmail();
  console.log(`  RESEND_API_KEY: ${hasKey ? 'configured' : 'MISSING'}`);
  console.log(`  RESEND_FROM_EMAIL: ${fromEmail}`);
  if (!hasKey) {
    console.warn('  ⚠️  OTP and transactional emails will fail until RESEND_API_KEY is set');
  } else if (!process.env.RESEND_FROM_EMAIL?.trim()) {
    console.warn(`  ⚠️  RESEND_FROM_EMAIL not set — using default sender: ${DEFAULT_FROM_EMAIL}`);
    console.warn('  ⚠️  Verify this domain is added and verified in your Resend dashboard');
  }
}

function getResendClient(): Resend {
  return new Resend(getResendApiKey());
}

type SendEmailOptions = {
  to: string | string[];
  subject: string;
  html: string;
  logContext: string;
};

async function sendEmail({ to, subject, html, logContext }: SendEmailOptions) {
  const from = getFromEmail();
  const toLabel = Array.isArray(to) ? to.join(', ') : to;

  console.log(`[Resend] ${logContext} — email send started (from: ${from}, to: ${toLabel})`);

  const result = await getResendClient().emails.send({ from, to, subject, html });

  if (result.error) {
    console.error(`[Resend] ${logContext} — email send failed`);
    console.error(`[Resend] ${logContext} — full response:`, JSON.stringify(result, null, 2));
    const detail = result.error.message || 'Email delivery failed';
    throw new Error(`Email delivery failed: ${detail}`);
  }

  console.log(`[Resend] ${logContext} — email sent successfully`);
  console.log(`[Resend] ${logContext} — full response:`, JSON.stringify(result, null, 2));
  return result;
}

export function mapEmailErrorStatus(message: string): number {
  if (message.includes('RESEND_API_KEY is not configured')) return 503;
  if (message.includes('Email delivery failed')) return 502;
  return 500;
}

const adminEmail = process.env.ADMIN_EMAIL || 'sunil@canvasbundi.in';

export const sendOtpEmail = async (
  to: string,
  otp: string,
  expiryMinutes: number,
  name: string,
) => {
  return sendEmail({
    to,
    subject: `${otp} — Your OnCanvas verification code`,
    html: otpEmailHtml(name, otp, expiryMinutes),
    logContext: `OTP verification (to: ${to})`,
  });
};

export const sendBackInStockEmail = async (
  to: string,
  productName: string,
  productId: number,
) => {
  return sendEmail({
    to,
    subject: `${productName} is back in stock — OnCanvas`,
    html: backInStockHtml(productName, productId),
    logContext: `back-in-stock (to: ${to})`,
  });
};

export const sendCustomOrderStatusEmail = async (
  to: string,
  customerName: string,
  statusLabel: string,
  message: string,
) => {
  return sendEmail({
    to,
    subject: `Custom order update — ${statusLabel}`,
    html: customOrderUpdateHtml(customerName, statusLabel, message),
    logContext: `custom-order-status (to: ${to})`,
  });
};

export const sendCustomQuotationEmail = async (
  to: string,
  customerName: string,
  amount: number,
  summary: string,
  validUntil?: string,
) => {
  return sendEmail({
    to,
    subject: `Your OnCanvas custom quotation`,
    html: quotationEmailHtml(customerName, amount, summary, validUntil),
    logContext: `custom-quotation (to: ${to})`,
  });
};

export const sendOrderConfirmationEmail = async (orderId: string, itemsCount: number, total: number) => {
  return sendEmail({
    to: adminEmail,
    subject: `Your Canvas order is confirmed! #${orderId}`,
    html: `
      <div>
        <h2>Your Canvas Order is Confirmed!</h2>
        <p>Order ID: <strong>${orderId}</strong></p>
        <p>Items: ${itemsCount}</p>
        <p>Total amount: ₹${total}</p>
        <p>Crafted in Bundi, Rajasthan.</p>
        <p>Expect delivery in 5-7 days.</p>
      </div>
    `,
    logContext: `order-confirmation (#${orderId})`,
  });
};

export const sendNewOrderAlertToAdmin = async (
  orderId: string,
  amount: number,
  customerName: string,
  phone: string,
  itemsCount: number,
  address: unknown,
  paymentMethod: string,
) => {
  return sendEmail({
    to: adminEmail,
    subject: `New Order #${orderId} — ₹${amount}`,
    html: `
      <div>
        <h2>New Order Alert</h2>
        <p>Order ID: ${orderId}</p>
        <p>Amount: ₹${amount}</p>
        <p>Customer: ${customerName} (${phone})</p>
        <p>Items: ${itemsCount}</p>
        <p>Payment Method: ${paymentMethod}</p>
        <p>Address: ${JSON.stringify(address)}</p>
      </div>
    `,
    logContext: `admin-order-alert (#${orderId})`,
  });
};

export const sendCustomOrderConfirmationEmail = async (customerName: string, customerEmail: string) => {
  return sendEmail({
    to: customerEmail || adminEmail,
    subject: `We received your custom order — OnCanvas`,
    html: luxuryEmailShell(
      'Request received',
      `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#4A2511;font-family:sans-serif;">Hi ${customerName},</p>
      <p style="margin:0;font-size:14px;line-height:1.6;color:#4A2511;font-family:sans-serif;">
        Thank you for your custom order request. Our team will review your details and contact you within 24 hours.
      </p>
      `,
    ),
    logContext: `custom-order-confirmation (to: ${customerEmail || adminEmail})`,
  });
};

export const sendCustomOrderAlertToAdmin = async (
  name: string,
  phone: string,
  email: string | undefined,
  description: string,
  dimensions: string | undefined,
) => {
  return sendEmail({
    to: adminEmail,
    subject: `New Custom Order from ${name}`,
    html: `
      <div>
        <h2>New Custom Order Request</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Email:</strong> ${email || 'N/A'}</p>
        <p><strong>Description:</strong> ${description}</p>
        <p><strong>Dimensions:</strong> ${dimensions || 'N/A'}</p>
      </div>
    `,
    logContext: `admin-custom-order (${name})`,
  });
};
