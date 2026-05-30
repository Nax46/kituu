import Product from '../models/Product';

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function nextProductId(): Promise<number> {
  const last = await Product.findOne().sort({ productId: -1 }).select('productId').lean();
  const base = 10000;
  if (!last?.productId) return base;
  return Math.max(base, last.productId + 1);
}

export async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = slugify(base) || 'product';
  let attempt = 0;
  while (attempt < 50) {
    const candidate = attempt === 0 ? slug : `${slug}-${attempt}`;
    const exists = await Product.findOne({
      slug: candidate,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).select('_id');
    if (!exists) return candidate;
    attempt += 1;
  }
  return `${slug}-${Date.now()}`;
}
