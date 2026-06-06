import { Router, Response } from 'express';
import Product from '../../models/Product';
import connectDB from '../../lib/db';
import { AuthRequest } from '../../middleware/authMiddleware';
import { productImageUpload } from '../../lib/upload';
import { nextProductId, uniqueSlug } from '../../lib/productHelpers';
import { normalizeProductImages, syncLegacyImageFields } from '../../lib/productImages';
import { adjustProductStock, syncStockFields } from '../../services/inventoryService';
import {
  getProductCount,
  normalizeAdminProduct,
  seedProductsIfEmpty,
} from '../../services/productSeedService';

const router = Router();

function parseProductBody(body: Record<string, unknown>, existing?: { slug?: string }) {
  const name = String(body.name || '').trim();
  const category = String(body.category || '').trim();
  if (!name || !category) {
    throw new Error('Name and category are required');
  }

  const price = Number(body.price);
  if (Number.isNaN(price) || price < 0) throw new Error('Valid price is required');

  const salePrice = body.salePrice != null && body.salePrice !== '' ? Number(body.salePrice) : undefined;
  const stock = body.stock != null ? Number(body.stock) : 0;
  const reservedStock = body.reservedStock != null ? Number(body.reservedStock) : 0;
  const tags = Array.isArray(body.tags)
    ? body.tags.map(String)
    : String(body.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

  return {
    name,
    category,
    subcategory: String(body.subcategory || '').trim(),
    price,
    salePrice: salePrice != null && !Number.isNaN(salePrice) ? salePrice : undefined,
    originalPrice: body.originalPrice != null ? Number(body.originalPrice) : undefined,
    description: String(body.description || ''),
    shortDescription: String(body.shortDescription || ''),
    ...syncLegacyImageFields(
      normalizeProductImages({
        images: body.images,
        image: body.image != null ? String(body.image) : undefined,
        galleryImages: Array.isArray(body.galleryImages)
          ? (body.galleryImages as string[])
          : undefined,
      }),
    ),
    stock: Number.isNaN(stock) ? 0 : stock,
    reservedStock: Number.isNaN(reservedStock) ? 0 : reservedStock,
    sku: String(body.sku || '').trim(),
    tags,
    isFeatured: Boolean(body.isFeatured),
    isTrending: Boolean(body.isTrending),
    isBestSeller: Boolean(body.isBestSeller),
    isActive: body.isActive !== false && body.isActive !== 'false',
    inStock: body.inStock !== false && body.inStock !== 'false' && stock > 0,
    rating: body.rating != null ? Number(body.rating) : 4.5,
    reviewCount: body.reviewCount != null ? Number(body.reviewCount) : 0,
    _existingSlug: existing?.slug,
  };
}

router.get('/', async (_req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const countBefore = await getProductCount();
    if (countBefore === 0) {
      await seedProductsIfEmpty();
    }

    const includeInactive = _req.query.includeInactive !== 'false';
    const filter = includeInactive ? {} : { isActive: true };
    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    const data = products.map((p) => normalizeAdminProduct(p as Record<string, unknown>));
    res.json({
      success: true,
      data,
      count: data.length,
      seeded: countBefore === 0 && data.length > 0,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/upload', productImageUpload.single('image'), (req: AuthRequest, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image uploaded' });
  }
  const url = `/uploads/products/${req.file.filename}`;
  res.json({ success: true, data: { url } });
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const parsed = parseProductBody(req.body);
    const productId = await nextProductId();
    const slug = await uniqueSlug(parsed.name);

    const product = await Product.create({
      ...parsed,
      productId,
      slug,
    });

    res.status(201).json({ success: true, data: product });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Could not create product' });
  }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const existing = await Product.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Product not found' });

    const parsed = parseProductBody(req.body, { slug: existing.slug });
    const { _existingSlug, ...fields } = parsed as typeof parsed & { _existingSlug?: string };
    if (req.body.name && String(req.body.name).trim() !== existing.name) {
      existing.slug = await uniqueSlug(String(req.body.name), String(existing._id));
    }
    Object.assign(existing, fields);
    syncStockFields(existing);
    await existing.save();

    res.json({ success: true, data: existing });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Could not update product' });
  }
});

router.patch('/:id/stock', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const action = req.body.action as 'increase' | 'decrease' | 'set';
    const quantity = Number(req.body.quantity);
    if (!['increase', 'decrease', 'set'].includes(action)) {
      return res.status(400).json({ success: false, message: 'action must be increase, decrease, or set' });
    }
    if (Number.isNaN(quantity) || quantity < 0) {
      return res.status(400).json({ success: false, message: 'Valid quantity is required' });
    }

    const product = await adjustProductStock(req.params.id, action, quantity, req.body.note);
    res.json({ success: true, data: product });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Stock update failed';
    res.status(400).json({ success: false, message });
  }
});

router.patch('/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    if (req.body.isActive !== undefined) {
      product.isActive = Boolean(req.body.isActive);
    }
    await product.save();
    res.json({ success: true, data: product });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const hard = req.query.hard === 'true';
    if (hard) {
      const product = await Product.findByIdAndDelete(req.params.id);
      if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
      return res.json({ success: true, message: 'Product permanently deleted' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    product.isActive = false;
    await product.save();
    res.json({ success: true, data: product, message: 'Product hidden' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
