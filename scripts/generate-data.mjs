import fs from "fs";
import path from "path";

const root = path.join(process.cwd(), "public", "products");
const outFile = path.join(process.cwd(), "src", "lib", "data.ts");
const exts = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

const CATEGORY_LABELS = {
  "home-diy": "Home DIY",
  temples: "Temples",
  lamps: "Lamps",
  "home-decor": "Home Decor",
  "office-decor": "Office Decor",
  "personalized-gifts": "Personalized Gifts",
};

const DEFAULT_SUB = {
  "home-diy": "DIY Kits",
  temples: "Home Temples",
  lamps: "Table Lamps",
  "home-decor": "Decorative Pieces",
  "office-decor": "Desk Organizer",
  "personalized-gifts": "Name Art",
};

const RELATED = {
  "Home Decor": ["Office Decor", "Lamps", "Home DIY"],
  Lamps: ["Home Decor", "Office Decor", "Home DIY"],
  Temples: ["Home Decor", "Personalized Gifts"],
  "Office Decor": ["Home Decor", "Personalized Gifts", "Lamps"],
  "Personalized Gifts": ["Home Decor", "Office Decor", "Temples"],
  "Home DIY": ["Home Decor", "Lamps"],
};

const BADGES = ["New", "Trending", "Best Seller", "Limited Edition"];

function walk(dir, list = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, list);
    else if (exts.has(path.extname(e.name).toLowerCase())) list.push(p);
  }
  return list;
}

function titleCase(slug) {
  return slug
    .split("-")
    .map((w) => (w.toUpperCase() === w ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function nameFromFile(base) {
  if (/^[a-f0-9]{32}$/i.test(base)) return null;
  return titleCase(base.replace(/\.(jpg|jpeg|png|webp|gif)$/i, "").replace(/[-_]+/g, " "));
}

function hash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h + s.charCodeAt(i) * (i + 1)) % 999983;
  return h;
}

const files = walk(root).sort();
const seen = new Set();
const products = [];

const publicDir = path.join(process.cwd(), "public");

for (const filePath of files) {
  const rel = path.relative(publicDir, filePath).replace(/\\/g, "/");
  const webPath = `/${rel}`;
  if (seen.has(webPath)) continue;
  seen.add(webPath);

  const segments = webPath.replace(/^\/products\/?/, "").split("/").filter(Boolean);
  let categorySlug;
  let subSlug;

  if (segments.length === 1) {
    categorySlug = "home-decor";
    subSlug = null;
  } else if (segments.length === 2) {
    categorySlug = segments[0];
    subSlug = CATEGORY_LABELS[categorySlug] ? null : null;
    if (!CATEGORY_LABELS[categorySlug]) {
      categorySlug = "home-decor";
      subSlug = null;
    }
  } else {
    categorySlug = segments[0];
    subSlug = segments[1];
  }

  const category = CATEGORY_LABELS[categorySlug] ?? titleCase(categorySlug);
  const subcategory = subSlug ? titleCase(subSlug) : DEFAULT_SUB[categorySlug] ?? "General";

  const base = path.basename(filePath, path.extname(filePath));
  const idx = products.length;
  const h = hash(webPath);

  let name = nameFromFile(base);
  if (!name) {
    const variants = ["Handcrafted", "Artisan", "Premium", "Classic", "Modern", "Rustic", "Elegant"];
    name = `${variants[h % variants.length]} ${subcategory} ${idx % 50 || ""}`.trim();
  }

  const price = 999 + (h % 4001);
  const discount = 10 + (h % 15);
  const originalPrice = Math.round(price / (1 - discount / 100));
  const rating = Math.round((4 + (h % 11) / 10) * 10) / 10;
  const reviewCount = 50 + (h % 451);
  const badge = BADGES[h % BADGES.length];

  products.push({
    id: idx + 1,
    name,
    price,
    category,
    subcategory,
    image: webPath,
    description: `${name} — premium handcrafted ${category.toLowerCase()} from our Bundi workshop, precision finish and secure packaging.`,
    rating,
    reviewCount,
    badge,
    originalPrice,
    categorySlug,
    subSlug: subSlug ?? "",
  });
}

const header = `export type ProductBadge = "New" | "Trending" | "Best Seller" | "Limited Edition";

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  subcategory: string;
  color?: string;
  image?: string;
  description?: string;
  rating?: number;
  reviewCount?: number;
  badge?: ProductBadge;
  originalPrice?: number;
}

/** Auto-generated from public/products/ — one product per image (${products.length} items) */
export const products: Product[] = [
`;

const body = products
  .map(
    (p) =>
      `  { id: ${p.id}, name: ${JSON.stringify(p.name)}, price: ${p.price}, category: ${JSON.stringify(p.category)}, subcategory: ${JSON.stringify(p.subcategory)}, image: ${JSON.stringify(p.image)}, description: ${JSON.stringify(p.description)}, rating: ${p.rating}, reviewCount: ${p.reviewCount}, badge: ${JSON.stringify(p.badge)}, originalPrice: ${p.originalPrice} },`,
  )
  .join("\n");

const helpers = `
];

export const RELATED_CATEGORIES: Record<string, string[]> = ${JSON.stringify(RELATED, null, 2)};

export function getProductByNumericId(id: number): Product | undefined {
  return products.find((p) => p.id === id);
}

export function slugToCategoryLabel(slug: string): string | undefined {
  const map: Record<string, string> = ${JSON.stringify(CATEGORY_LABELS, null, 2)};
  return map[slug];
}

export function slugToSubcategoryLabel(slug: string): string {
  return slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export function filterProductsByCategoryPath(categoryPath: string): Product[] {
  const parts = categoryPath.replace(/^\\/categories\\/?/, "").split("/").filter(Boolean);
  if (parts.length === 0) return [...products];
  const catLabel = slugToCategoryLabel(parts[0]);
  if (!catLabel) return [];
  let list = products.filter((p) => p.category === catLabel);
  if (parts.length >= 2) {
    const subLabel = slugToSubcategoryLabel(parts[1]);
    list = list.filter((p) => p.subcategory.toLowerCase() === subLabel.toLowerCase());
  }
  return list;
}

export function getRecommendedProducts(
  source: Product | undefined,
  excludeIds: number[] = [],
  limit = 8,
): Product[] {
  if (!source) return products.filter((p) => !excludeIds.includes(p.id)).slice(0, limit);
  const exclude = new Set([source.id, ...excludeIds]);
  const pool = products.filter((p) => !exclude.has(p.id));
  const sameSub = pool.filter((p) => p.subcategory === source.subcategory && p.category === source.category);
  const sameCat = pool.filter(
    (p) => p.category === source.category && p.subcategory !== source.subcategory,
  );
  const relatedCats = RELATED_CATEGORIES[source.category] ?? [];
  const related = pool.filter(
    (p) => relatedCats.includes(p.category) && p.category !== source.category,
  );
  const rest = pool.filter(
    (p) =>
      !sameSub.includes(p) &&
      !sameCat.includes(p) &&
      !related.includes(p),
  );
  return [...sameSub, ...sameCat, ...related, ...rest].slice(0, limit);
}
`;

fs.writeFileSync(outFile, header + body + helpers);
console.log(`Wrote ${products.length} products to ${outFile}`);
