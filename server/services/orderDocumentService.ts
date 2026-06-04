import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const bwipjs = require('bwip-js') as {
  toBuffer: (
    opts: Record<string, unknown>,
    cb: (err: Error | null, png: Buffer) => void,
  ) => void;
};
import type { IUserOrder } from '../models/Order';
import UserOrder from '../models/Order';
import { getOrCreateSettings } from '../models/Settings';
import {
  ensureDocumentDirs,
  getInvoicesDir,
  getShippingLabelsDir,
  publicUploadUrl,
} from '../lib/documentPaths';
import { calculateOrderTotals } from '../utils/orderHelpers';

const bwipToBuffer = promisify(bwipjs.toBuffer);

export function getClientBaseUrl(): string {
  const url = process.env.CLIENT_URL || 'http://localhost:8080';
  return url.replace(/\/$/, '');
}

export function buildShippingQrPayload(order: IUserOrder) {
  const addr = order.shippingAddress;
  return {
    orderId: order.orderId,
    customerName: addr.name,
    phone: addr.mobile,
    address: [addr.address, addr.city, addr.state, addr.pincode].filter(Boolean).join(', '),
    paymentType: order.paymentMethod === 'cod' ? 'COD' : 'PREPAID',
    orderStatus: order.status,
  };
}

export function buildTrackingQrUrl(orderId: string): string {
  return `${getClientBaseUrl()}/track/${encodeURIComponent(orderId)}`;
}

export function buildAdminScanUrl(orderId: string): string {
  return `${getClientBaseUrl()}/admin/orders/${encodeURIComponent(orderId)}`;
}

export function estimatePackage(order: IUserOrder) {
  const qty = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const weightKg = Math.max(0.5, Math.round(qty * 0.35 * 10) / 10);
  let dimensions = '25 × 18 × 8 cm';
  if (qty > 3) dimensions = '35 × 28 × 12 cm';
  else if (qty > 1) dimensions = '30 × 22 × 10 cm';
  return {
    weightKg: `${weightKg} kg`,
    dimensions,
  };
}

export async function generateBarcodePng(text: string): Promise<Buffer> {
  return bwipToBuffer({
    bcid: 'code128',
    text,
    scale: 3,
    height: 14,
    includetext: true,
    textxalign: 'center',
  });
}

export async function generateQrPng(data: string): Promise<Buffer> {
  return QRCode.toBuffer(data, {
    type: 'png',
    margin: 1,
    width: 220,
    errorCorrectionLevel: 'M',
  });
}

export async function nextInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;
  const last = await UserOrder.findOne({ invoiceNumber: { $regex: `^${prefix}` } })
    .sort({ invoiceNumber: -1 })
    .select('invoiceNumber')
    .lean();
  let seq = 1;
  if (last?.invoiceNumber) {
    const tail = last.invoiceNumber.replace(prefix, '');
    seq = (parseInt(tail, 10) || 0) + 1;
  }
  return `${prefix}${String(seq).padStart(6, '0')}`;
}

async function resolveTotals(order: IUserOrder) {
  const subtotal =
    order.subtotal ?? order.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const settings = await getOrCreateSettings();
  const threshold = Number(settings.freeShippingThreshold) || 0;
  const shippingFee = Number(settings.shippingCharges) || 0;
  const deliveryCharge =
    order.deliveryCharge ?? (subtotal >= threshold ? 0 : shippingFee);
  const gstPercent = Number(settings.gstPercent) || 0;
  let taxAmount = order.taxAmount ?? Math.round((subtotal * gstPercent) / 100);
  const grandTotal = order.totalAmount;
  const computed = subtotal + deliveryCharge + taxAmount;
  if (Math.abs(computed - grandTotal) > 1) {
    taxAmount = Math.max(0, grandTotal - subtotal - deliveryCharge);
  }
  return { subtotal, deliveryCharge, taxAmount, grandTotal, settings };
}

function logoPath(): string | null {
  const p = path.resolve(__dirname, '../../public/ON_CANVAS_FULL_Logo-removebg-preview.png');
  return fs.existsSync(p) ? p : null;
}

function formatInr(n: number): string {
  return `₹${n.toLocaleString('en-IN')}`;
}

function paymentMethodLabel(method: string): string {
  return method === 'cod' ? 'Cash on Delivery' : 'Online Payment';
}

function statusLabel(status: string): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

async function writeInvoicePdf(
  order: IUserOrder,
  opts: { invoiceNumber: string; trackingQrUrl: string },
  filePath: string,
): Promise<void> {
  const { subtotal, deliveryCharge, taxAmount, grandTotal, settings } = await resolveTotals(order);
  const addr = order.shippingAddress;
  const user = order.userId as { email?: string; name?: string } | undefined;
  const email =
    typeof user === 'object' && user && 'email' in user ? String(user.email || '') : '';
  const invoiceDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const placedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const qrBuf = await generateQrPng(opts.trackingQrUrl);
  const doc = new PDFDocument({ size: 'A4', margin: 48 });
  const stream = fs.createWriteStream(filePath);
  doc.pipe(stream);

  const logo = logoPath();
  if (logo) doc.image(logo, 48, 42, { width: 140 });
  else {
    doc.fontSize(22).fillColor('#8b1a1a').text('OnCanvas', 48, 48);
  }

  doc.fontSize(10).fillColor('#666').text('TAX INVOICE', 400, 48, { align: 'right', width: 147 });
  doc.fontSize(9).fillColor('#444');
  doc.text(`Invoice No: ${opts.invoiceNumber}`, 400, 64, { align: 'right', width: 147 });
  doc.text(`Invoice Date: ${invoiceDate}`, 400, 78, { align: 'right', width: 147 });
  doc.text(`Order ID: ${order.orderId}`, 400, 92, { align: 'right', width: 147 });
  doc.text(`Order Date: ${placedDate}`, 400, 106, { align: 'right', width: 147 });

  doc.moveDown(3);
  const yCustomer = doc.y;
  doc.fontSize(11).fillColor('#8b1a1a').text('Bill To', 48, yCustomer);
  doc.fontSize(10).fillColor('#333');
  doc.text(addr.name, 48, yCustomer + 16);
  doc.text(`Phone: ${addr.mobile}`, 48, doc.y + 2);
  if (email) doc.text(`Email: ${email}`, 48, doc.y + 2);
  doc.text(
    `${addr.address}\n${addr.city}, ${addr.state} ${addr.pincode}`,
    48,
    doc.y + 4,
    { width: 260 },
  );

  doc.fontSize(11).fillColor('#8b1a1a').text('Ship To', 320, yCustomer);
  doc.fontSize(10).fillColor('#333').text(
    `${addr.name}\n${addr.address}\n${addr.city}, ${addr.state} ${addr.pincode}`,
    320,
    yCustomer + 16,
    { width: 227 },
  );

  doc.moveDown(2);
  const tableTop = doc.y + 8;
  doc.rect(48, tableTop, 499, 22).fill('#8b1a1a');
  doc.fillColor('#fff').fontSize(9);
  doc.text('Product', 56, tableTop + 6, { width: 200 });
  doc.text('Qty', 280, tableTop + 6, { width: 40, align: 'center' });
  doc.text('Price', 330, tableTop + 6, { width: 70, align: 'right' });
  doc.text('Total', 420, tableTop + 6, { width: 110, align: 'right' });

  let rowY = tableTop + 28;
  doc.fillColor('#333').fontSize(9);
  for (const item of order.items) {
    const lineTotal = item.price * item.quantity;
    doc.text(item.name, 56, rowY, { width: 210 });
    doc.text(String(item.quantity), 280, rowY, { width: 40, align: 'center' });
    doc.text(formatInr(item.price), 330, rowY, { width: 70, align: 'right' });
    doc.text(formatInr(lineTotal), 420, rowY, { width: 110, align: 'right' });
    rowY += 22;
    doc.moveTo(48, rowY - 4).lineTo(547, rowY - 4).strokeColor('#eee').stroke();
  }

  const summaryX = 340;
  let summaryY = rowY + 16;
  doc.fillColor('#333').fontSize(10);
  const summaryLines: [string, string][] = [
    ['Subtotal', formatInr(subtotal)],
    ['Shipping', formatInr(deliveryCharge)],
    ['Tax (GST)', formatInr(taxAmount)],
  ];
  for (const [label, value] of summaryLines) {
    doc.text(label, summaryX, summaryY, { width: 100 });
    doc.text(value, summaryX + 100, summaryY, { width: 107, align: 'right' });
    summaryY += 18;
  }
  doc.fontSize(11).fillColor('#8b1a1a');
  doc.text('Grand Total', summaryX, summaryY, { width: 100 });
  doc.text(formatInr(grandTotal), summaryX + 100, summaryY, { width: 107, align: 'right' });

  summaryY += 28;
  doc.fontSize(10).fillColor('#333');
  doc.text('Payment', 48, summaryY);
  doc.text(
    `${paymentMethodLabel(order.paymentMethod)} — ${statusLabel(order.paymentStatus)}`,
    48,
    summaryY + 14,
  );

  if (order.status === 'delivered') {
    const qrY = summaryY;
    doc.image(qrBuf, 48, qrY + 40, { width: 72 });
    doc.fontSize(8).fillColor('#666').text('Scan to track your order', 48, qrY + 118, { width: 120 });
  }

  doc.fontSize(9).fillColor('#666');
  const footerY = 720;
  doc.text(`${settings.storeName} · ${settings.storeAddress || 'India'}`, 48, footerY, {
    width: 499,
    align: 'center',
  });
  doc.text(
    `Support: ${settings.contactNumber || '—'} · ${settings.email || 'support@oncanvas.art'}`,
    48,
    footerY + 14,
    { width: 499, align: 'center' },
  );
  doc.fontSize(10).fillColor('#8b1a1a').text('Thank you for shopping with OnCanvas!', 48, footerY + 32, {
    width: 499,
    align: 'center',
  });

  doc.end();
  await new Promise<void>((resolve, reject) => {
    stream.on('finish', () => resolve());
    stream.on('error', reject);
  });
}

type PdfDoc = InstanceType<typeof PDFDocument>;

async function renderShippingLabelPage(
  doc: PdfDoc,
  order: IUserOrder,
  qrScanUrl: string,
): Promise<void> {
  const addr = order.shippingAddress;
  const pkg = estimatePackage(order);
  const paymentBadge = order.paymentMethod === 'cod' ? 'COD' : 'PREPAID';
  const qrBuf = await generateQrPng(qrScanUrl);
  const barcodeBuf = await generateBarcodePng(order.orderId);

  let y = 20;
  doc.fontSize(14).fillColor('#8b1a1a').text('OnCanvas', 16, y, { width: 256, align: 'center' });
  y += 28;
  doc.image(qrBuf, 94, y, { width: 100 });
  y += 108;
  doc.image(barcodeBuf, 24, y, { width: 240 });
  y += 56;

  doc.roundedRect(16, y, 256, 22, 4).fill(paymentBadge === 'COD' ? '#b45309' : '#15803d');
  doc.fillColor('#fff').fontSize(11).text(paymentBadge, 16, y + 5, { width: 256, align: 'center' });
  y += 32;

  doc.fillColor('#111').fontSize(11).text(addr.name, 16, y, { width: 256 });
  y += 16;
  doc.fontSize(10).fillColor('#333');
  doc.text(`Phone: ${addr.mobile}`, 16, y);
  y += 14;
  doc.text(addr.address, 16, y, { width: 256 });
  y += doc.heightOfString(addr.address, { width: 256 }) + 4;
  doc.text(`${addr.city}, ${addr.state}`, 16, y);
  y += 14;
  doc.text(`PIN: ${addr.pincode}`, 16, y);
  y += 18;

  doc.rect(16, y, 256, 1).fill('#ddd');
  y += 10;

  doc.fontSize(9).fillColor('#444');
  doc.text(`Order ID: ${order.orderId}`, 16, y);
  y += 12;
  doc.text(`Status: ${statusLabel(order.status)}`, 16, y);
  y += 12;
  doc.text(`Weight: ${pkg.weightKg}`, 16, y);
  y += 12;
  doc.text(`Dimensions: ${pkg.dimensions}`, 16, y);
}

async function writeShippingLabelPdf(
  order: IUserOrder,
  qrScanUrl: string,
  filePath: string,
): Promise<void> {
  const doc = new PDFDocument({ size: [288, 432], margin: 16 });
  const stream = fs.createWriteStream(filePath);
  doc.pipe(stream);
  await renderShippingLabelPage(doc, order, qrScanUrl);
  doc.end();
  await new Promise<void>((resolve, reject) => {
    stream.on('finish', () => resolve());
    stream.on('error', reject);
  });
}

export async function syncOrderFinancials(order: IUserOrder): Promise<void> {
  const totals = await calculateOrderTotals(order.items);
  const settings = await getOrCreateSettings();
  const gstPercent = Number(settings.gstPercent) || 0;
  const taxAmount = Math.round((totals.subtotal * gstPercent) / 100);
  order.subtotal = totals.subtotal;
  order.deliveryCharge = totals.deliveryCharge;
  order.taxAmount = taxAmount;
}

export async function generateShippingLabelForOrder(
  order: IUserOrder,
  options?: { force?: boolean },
): Promise<IUserOrder> {
  ensureDocumentDirs();
  if (order.shippingLabelUrl && !options?.force) return order;

  const qrPayload = JSON.stringify(buildShippingQrPayload(order));
  const barcodeText = order.orderId;
  const qrDataForLabel = qrPayload;

  const pkg = estimatePackage(order);
  order.packageWeight = pkg.weightKg;
  order.packageDimensions = pkg.dimensions;
  order.qrCodeData = qrPayload;
  order.barcodeData = barcodeText;

  const safeId = order.orderId.replace(/[^a-zA-Z0-9-_]/g, '_');
  const fileName = `label-${safeId}.pdf`;
  const filePath = path.join(getShippingLabelsDir(), fileName);

  await writeShippingLabelPdf(order, qrDataForLabel, filePath);

  order.shippingLabelUrl = publicUploadUrl(`shipping-labels/${fileName}`);
  const now = new Date();
  order.documentsGeneratedAt = now;
  order.generatedAt = now;
  await order.save();
  return order;
}

export async function generateInvoiceForOrder(
  order: IUserOrder,
  options?: { force?: boolean },
): Promise<IUserOrder> {
  ensureDocumentDirs();
  if (order.invoiceUrl && order.invoiceNumber && !options?.force) return order;

  if (!order.populated('userId')) {
    await order.populate('userId', 'name email mobileNumber');
  }

  if (!order.subtotal) await syncOrderFinancials(order);

  if (!order.invoiceNumber) {
    order.invoiceNumber = await nextInvoiceNumber();
  }

  const trackingQrUrl = buildTrackingQrUrl(order.orderId);
  const safeId = order.orderId.replace(/[^a-zA-Z0-9-_]/g, '_');
  const fileName = `invoice-${safeId}.pdf`;
  const filePath = path.join(getInvoicesDir(), fileName);

  await writeInvoicePdf(
    order,
    { invoiceNumber: order.invoiceNumber, trackingQrUrl },
    filePath,
  );

  order.invoiceUrl = publicUploadUrl(`invoices/${fileName}`);
  const now = new Date();
  order.documentsGeneratedAt = now;
  order.generatedAt = now;
  await order.save();
  return order;
}

export async function generateBulkShippingLabelsPdf(orderIds: string[]): Promise<Buffer> {
  const orders = await UserOrder.find({ orderId: { $in: orderIds } }).sort({ createdAt: -1 });
  if (orders.length === 0) throw new Error('No orders found');

  for (const order of orders) {
    await generateShippingLabelForOrder(order);
  }

  const doc = new PDFDocument({ autoFirstPage: false });
  const chunks: Buffer[] = [];
  doc.on('data', (chunk: Buffer) => chunks.push(chunk));

  for (const order of orders) {
    doc.addPage({ size: [288, 432], margin: 16 });
    const qrContent =
      order.qrCodeData || JSON.stringify(buildShippingQrPayload(order));
    await renderShippingLabelPage(doc, order, qrContent);
  }

  doc.end();
  await new Promise<void>((resolve) => doc.on('end', resolve));
  return Buffer.concat(chunks);
}

function getUploadsRoot(): string {
  return path.resolve(__dirname, '../../uploads');
}

export function resolveDocumentAbsoluteUrl(storedUrl: string): string | null {
  if (!storedUrl) return null;
  const relative = storedUrl.replace(/^\/uploads\//, '');
  const abs = path.join(getUploadsRoot(), relative);
  return fs.existsSync(abs) ? abs : null;
}
