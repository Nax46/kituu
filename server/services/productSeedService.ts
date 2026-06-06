import fs from 'fs';
import path from 'path';
import Product from '../models/Product';
import { computeAvailableStock, syncStockFields } from './inventoryService';

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

const CATEGORY_LABELS: Record<string, string> = {
  'home-diy': 'Home DIY',
  temples: 'Temples',
  paintings: 'Paintings',
  lamps: 'Lamps',
  'office-decor': 'Office Decor',
  'personalized-gifts': 'Personalized Gifts',
};

const DEFAULT_SUB: Record<string, string> = {
  'home-diy': 'DIY Kits',
  temples: 'Home Temples',
  paintings: 'Miniatures',
  lamps: 'Table Lamps',
  'office-decor': 'Desk Organizer',
  'personalized-gifts': 'Name Art',
};

function titleCase(slug: string) {
  return slug
    .split('-')
    .map((w) => (w.toUpperCase() === w ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h + s.charCodeAt(i) * (i + 1)) % 999983;
  return h;
}

function walk(dir: string, list: string[] = []): string[] {
  if (!fs.existsSync(dir)) return list;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, list);
    else if (IMAGE_EXTS.has(path.extname(entry.name).toLowerCase())) list.push(full);
  }
  return list;
}

function resolvePublicProductsRoot() {
  const candidates = [
    path.resolve(__dirname, '../../public/products'),
    path.resolve(process.cwd(), 'public/products'),
    path.resolve(process.cwd(), '../public/products'),
  ];
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

let seedingPromise: Promise<number> | null = null;

export async function getProductCount() {
  return Product.countDocuments();
}

/** Seed MongoDB from public/products images when the collection is empty. */
export async function seedProductsIfEmpty(): Promise<number> {
  const existing = await getProductCount();
  if (existing > 0) return existing;

  if (seedingPromise) return seedingPromise;

  seedingPromise = (async () => {
    const productsRoot = resolvePublicProductsRoot();
    const publicDir = path.dirname(productsRoot);
    const files = walk(productsRoot).sort();

    if (files.length === 0) {
      console.warn('productSeedService: no images found under', productsRoot);
      return 0;
    }

    const seen = new Set<string>();
    const docs: Array<Record<string, unknown>> = [];
    let productId = 10000;

    for (const filePath of files) {
      const rel = path.relative(publicDir, filePath).replace(/\\/g, '/');
      const webPath = `/${rel}`;
      if (seen.has(webPath)) continue;
      seen.add(webPath);

      const segments = webPath.replace(/^\/products\/?/, '').split('/').filter(Boolean);
      let categorySlug = 'home-diy';
      let subSlug: string | null = null;

      if (segments.length >= 2 && CATEGORY_LABELS[segments[0]]) {
        categorySlug = segments[0];
        subSlug = segments.length > 2 ? segments[1] : null;
      }

      const category = CATEGORY_LABELS[categorySlug] ?? titleCase(categorySlug);
      const subcategory = subSlug ? titleCase(subSlug) : DEFAULT_SUB[categorySlug] ?? 'General';

      const base = path.basename(filePath, path.extname(filePath));
      const h = hash(webPath);
      const variants = ['Handcrafted', 'Artisan', 'Premium', 'Classic', 'Modern', 'Rustic', 'Elegant'];
      const name =
        /^[a-f0-9]{32}$/i.test(base)
          ? `${variants[h % variants.length]} ${subcategory}`.trim()
          : titleCase(base.replace(/[-_]+/g, ' '));

      const price = 999 + (h % 4001);
      const discount = 10 + (h % 15);
      const originalPrice = Math.round(price / (1 - discount / 100));
      const stock = 12 + (h % 39);
      const slug = `${slugify(name)}-${productId}`;

      const doc = {
        productId,
        slug,
        name,
        price,
        originalPrice,
        category,
        subcategory,
        description: `${name} — premium handcrafted ${category.toLowerCase()} from OnCanvas, Bundi.`,
        shortDescription: `${name} from OnCanvas.`,
        images: [{ url: webPath, label: 'Front' }],
        image: webPath,
        galleryImages: [] as string[],
        stock,
        reservedStock: 0,
        sku: `OC-${productId}`,
        tags: [category, subcategory],
        isFeatured: h % 7 === 0,
        isTrending: h % 5 === 0,
        isBestSeller: h % 11 === 0,
        isActive: true,
        rating: Math.round((4 + (h % 11) / 10) * 10) / 10,
        reviewCount: 50 + (h % 451),
      };

      syncStockFields(doc as { stock: number; reservedStock?: number; availableStock?: number; inStock?: boolean });
      docs.push(doc);
      productId += 1;
    }

    await Product.insertMany(docs, { ordered: false });
    console.log(`✅ Seeded ${docs.length} products into MongoDB from ${productsRoot}`);
    return docs.length;
  })();

  try {
    return await seedingPromise;
  } finally {
    seedingPromise = null;
  }
}

export function normalizeAdminProduct(raw: Record<string, unknown>) {
  const stock = Math.max(0, Number(raw.stock) || 0);
  const reservedStock = Math.max(0, Number(raw.reservedStock) || 0);
  const availableStock = computeAvailableStock({ stock, reservedStock });
  return {
    ...raw,
    _id: String(raw._id ?? raw.id ?? ''),
    productId: Number(raw.productId) || 0,
    name: String(raw.name ?? ''),
    category: String(raw.category ?? ''),
    price: Number(raw.price) || 0,
    salePrice: raw.salePrice != null ? Number(raw.salePrice) : undefined,
    stock,
    reservedStock,
    availableStock,
    image: String(raw.image ?? ''),
    isActive: raw.isActive !== false,
  };
}
