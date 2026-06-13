import Product from '../models/Product';
import StockNotification from '../models/StockNotification';
import { sendBackInStockEmail } from '../lib/resend';

export function computeAvailableStock(input: {
  stock?: number;
  reservedStock?: number;
}): number {
  const stock = Math.max(0, Number(input.stock) || 0);
  const reserved = Math.max(0, Number(input.reservedStock) || 0);
  return Math.max(0, stock - reserved);
}

export function computeInStock(input: {
  stock?: number;
  reservedStock?: number;
  isActive?: boolean;
}): boolean {
  if (input.isActive === false) return false;
  return computeAvailableStock(input) > 0;
}

export function syncStockFields(product: {
  stock: number;
  reservedStock?: number;
  availableStock?: number;
  inStock?: boolean;
}) {
  const stock = Math.max(0, Number(product.stock) || 0);
  const reserved = Math.max(0, Number(product.reservedStock) || 0);
  product.stock = stock;
  product.reservedStock = reserved;
  product.availableStock = computeAvailableStock({ stock, reservedStock: reserved });
  product.inStock = product.availableStock > 0;
  return product;
}

export async function adjustProductStock(
  productMongoId: string,
  action: 'increase' | 'decrease' | 'set',
  quantity: number,
  adminNote?: string,
) {
  const product = await Product.findById(productMongoId);
  if (!product) throw new Error('Product not found');

  const qty = Math.max(0, Math.floor(Number(quantity) || 0));
  const previousAvailable = Math.max(0, (product.stock || 0) - (product.reservedStock || 0));

  if (action === 'set') {
    product.stock = qty;
  } else if (action === 'increase') {
    product.stock = (product.stock || 0) + qty;
  } else if (action === 'decrease') {
    product.stock = Math.max(0, (product.stock || 0) - qty);
  } else {
    throw new Error('Invalid stock action');
  }

  syncStockFields(product);
  await product.save();

  const newAvailable = product.availableStock ?? 0;
  if (previousAvailable === 0 && newAvailable > 0) {
    await notifyBackInStock(product.productId, product.name);
  }

  void adminNote;
  return product;
}

export async function reserveAndDecrementStock(
  items: Array<{ productId: number; quantity: number; name?: string }>,
) {
  for (const item of items) {
    let product = await Product.findOne({ productId: item.productId, isActive: true });
    if (!product && item.name?.trim()) {
      product = await Product.findOne({
        name: item.name.trim(),
        isActive: true,
      });
    }
    if (!product) {
      throw new Error(`Product #${item.productId} is no longer available`);
    }

    syncStockFields(product);
    const available = product.availableStock ?? 0;
    if (available < item.quantity) {
      throw new Error(
        `Insufficient stock for "${product.name}". Only ${available} available.`,
      );
    }

    product.stock = Math.max(0, (product.stock || 0) - item.quantity);
    syncStockFields(product);
    await product.save();
  }
}

async function notifyBackInStock(productId: number, productName: string) {
  const pending = await StockNotification.find({
    productId,
    completed: false,
  }).limit(500);

  for (const row of pending) {
    try {
      await sendBackInStockEmail(row.email, productName, productId);
      row.completed = true;
      row.completedAt = new Date();
      await row.save();
    } catch (err) {
      console.error('Back-in-stock email failed:', err);
    }
  }
}

export async function createStockNotification(params: {
  productId: number;
  email: string;
  userId?: string;
}) {
  const email = params.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Valid email is required');
  }

  const product = await Product.findOne({ productId: params.productId });
  if (!product) throw new Error('Product not found');

  syncStockFields(product);
  if ((product.availableStock ?? 0) > 0) {
    throw new Error('Product is already in stock');
  }

  const existing = await StockNotification.findOne({
    productId: params.productId,
    email,
    completed: false,
  });
  if (existing) {
    return existing;
  }

  return StockNotification.create({
    productId: params.productId,
    email,
    userId: params.userId,
    completed: false,
  });
}
