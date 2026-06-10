import { Router, Request, Response } from 'express';
import Product from '../models/Product';
import connectDB from '../lib/db';
import { normalizeProductImages, syncLegacyImageFields } from '../lib/productImages';
import { seedProductsIfEmpty } from '../services/productSeedService';
import { computeAvailableStock, computeInStock } from '../services/inventoryService';

const router = Router();

function toPublicProduct(p: Record<string, unknown>) {
  const salePrice = p.salePrice as number | undefined;
  const price = Number(p.price) || 0;
  const effectivePrice = salePrice != null && salePrice > 0 ? salePrice : price;
  let badge: string | undefined;
  if (p.isBestSeller) badge = 'Best Seller';
  else if (p.isTrending) badge = 'Trending';
  else if (p.isFeatured) badge = 'New';

  const synced = syncLegacyImageFields(
    normalizeProductImages({
      images: p.images,
      image: p.image as string | undefined,
      galleryImages: p.galleryImages as string[] | undefined,
    }),
  );

  const stock = Number(p.stock) || 0;
  const reservedStock = Number(p.reservedStock) || 0;
  const availableStock = computeAvailableStock({ stock, reservedStock });
  const active = p.isActive !== false;

  return {
    id: p.productId,
    _id: p._id,
    slug: p.slug,
    name: p.name,
    price: effectivePrice,
    originalPrice: p.originalPrice || (salePrice ? price : undefined),
    category: p.category,
    subcategory: p.subcategory,
    image: synced.image,
    images: synced.images,
    galleryImages: synced.galleryImages,
    description: p.description || p.shortDescription,
    shortDescription: p.shortDescription,
    rating: p.rating ?? 4.5,
    reviewCount: p.reviewCount ?? 0,
    badge,
    stock,
    reservedStock,
    availableStock,
    inStock: computeInStock({ stock, reservedStock, isActive: active }),
    isSoldOut: !active || availableStock <= 0,
    isActive: active,
    isFeatured: p.isFeatured,
    isTrending: p.isTrending,
    isBestSeller: p.isBestSeller,
    tags: p.tags,
    sku: p.sku,
  };
}

router.get('/', async (req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable', data: [] });

    await seedProductsIfEmpty();

    const filter: Record<string, unknown> = { isActive: true };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.featured === 'true') filter.isFeatured = true;
    if (req.query.trending === 'true') filter.isTrending = true;
    if (req.query.bestSeller === 'true') filter.isBestSeller = true;

    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    const data = products
      .map((p) => {
        try {
          return toPublicProduct(p as Record<string, unknown>);
        } catch (mapErr) {
          console.error('[products] serialize failed', (p as { _id?: unknown; slug?: string })._id, (p as { slug?: string }).slug, mapErr);
          return null;
        }
      })
      .filter(Boolean);
    res.json({ success: true, data });
  } catch (error: any) {
    console.error('[products] list error:', error);
    res.status(500).json({ success: false, message: error.message, data: [] });
  }
});

router.get('/featured', async (_req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.json({ success: true, data: [] });
    const products = await Product.find({ isActive: true, isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(24)
      .lean();
    res.json({ success: true, data: products.map((p) => toPublicProduct(p as Record<string, unknown>)) });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message, data: [] });
  }
});

/** Resolve legacy static storefront ids → Mongo product by image path. */
router.get('/lookup', async (req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const image = String(req.query.image || '').trim();
    if (!image) {
      return res.status(400).json({ success: false, message: 'image query parameter is required' });
    }

    const product = await Product.findOne({ isActive: true, image }).lean();
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: toPublicProduct(product as Record<string, unknown>) });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const db = await connectDB();
    if (!db) return res.status(503).json({ success: false, message: 'Database unavailable' });

    const idParam = req.params.id;
    const numericId = Number(idParam);
    const product = await Product.findOne({
      isActive: true,
      $or: [
        ...(Number.isFinite(numericId) ? [{ productId: numericId }] : []),
        { slug: idParam },
        ...(idParam.match(/^[a-f0-9]{24}$/i) ? [{ _id: idParam }] : []),
      ],
    }).lean();

    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: toPublicProduct(product as Record<string, unknown>) });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
