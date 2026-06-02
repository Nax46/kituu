import fs from 'fs';
import path from 'path';

const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');

export function getUploadsRoot(): string {
  return UPLOADS_ROOT;
}

export function getInvoicesDir(): string {
  return path.join(UPLOADS_ROOT, 'invoices');
}

export function getShippingLabelsDir(): string {
  return path.join(UPLOADS_ROOT, 'shipping-labels');
}

export function ensureDocumentDirs(): void {
  for (const dir of [UPLOADS_ROOT, getInvoicesDir(), getShippingLabelsDir()]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
}

export function publicUploadUrl(relativePath: string): string {
  const normalized = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  return `/uploads/${normalized}`;
}
