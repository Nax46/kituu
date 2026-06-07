import { Resend } from 'resend';
import dotenv from 'dotenv';
import {
  backInStockHtml,
  customOrderUpdateHtml,
  luxuryEmailShell,
  otpEmailHtml,
  quotationEmailHtml,
} from './emailTemplates';

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy_key_123');
const fromEmail = process.env.FROM_EMAIL || 'orders@oncanvas.in';
const adminEmail = process.env.ADMIN_EMAIL || 'sunil@oncanvas.in';

export const sendOtpEmail = async (
  to: string,
  otp: string,
  expiryMinutes: number,
  name: string,
) => {
  return resend.emails.send({
    from: fromEmail,
    to,
    subject: `${otp} — Your OnCanvas verification code`,
    html: otpEmailHtml(name, otp, expiryMinutes),
  });
};

export const sendBackInStockEmail = async (
  to: string,
  productName: string,
  productId: number,
) => {
  return resend.emails.send({
    from: fromEmail,
    to,
    subject: `${productName} is back in stock — OnCanvas`,
    html: backInStockHtml(productName, productId),
  });
};

export const sendCustomOrderStatusEmail = async (
  to: string,
  customerName: string,
  statusLabel: string,
  message: string,
) => {
  return resend.emails.send({
    from: fromEmail,
    to,
    subject: `Custom order update — ${statusLabel}`,
    html: customOrderUpdateHtml(customerName, statusLabel, message),
  });
};

export const sendCustomQuotationEmail = async (
  to: string,
  customerName: string,
  amount: number,
  summary: string,
  validUntil?: string,
) => {
  return resend.emails.send({
    from: fromEmail,
    to,
    subject: `Your OnCanvas custom quotation`,
    html: quotationEmailHtml(customerName, amount, summary, validUntil),
  });
};

export const sendOrderConfirmationEmail = async (orderId: string, itemsCount: number, total: number) => {
  return resend.emails.send({
    from: fromEmail,
    to: adminEmail, // Replace with actual customer email in production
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
  });
};

export const sendNewOrderAlertToAdmin = async (orderId: string, amount: number, customerName: string, phone: string, itemsCount: number, address: any, paymentMethod: string) => {
  return resend.emails.send({
    from: fromEmail,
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
  });
};

export const sendCustomOrderConfirmationEmail = async (customerName: string, customerEmail: string) => {
  return resend.emails.send({
    from: fromEmail,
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
  });
};

export const sendCustomOrderAlertToAdmin = async (name: string, phone: string, email: string | undefined, description: string, dimensions: string | undefined) => {
  return resend.emails.send({
    from: fromEmail,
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
  });
};
