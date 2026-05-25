import type { MockProduct, ProductBadge } from "@/lib/mockProducts";
import {
  resolveSitePath,
  SITE_PATH_ALIASES,
  SITE_PRODUCT_NAME_SEEDS,
} from "./siteCatalogData";

const BADGES: ProductBadge[] = ["New", "Trending", "Best Seller", "Limited Edition"];

const IMAGE_POOLS: Record<string, string[]> = {
  home: [
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1563861826100-9cb518e86a24?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1616486338812-3d58e0e9e0c3?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
  ],
  collections: [
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1452860606248-08befadbe6f8?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1518199266791-5375a575a556?auto=format&fit=crop&w=800&q=80",
  ],
  rooms: [
    "https://images.unsplash.com/photo-1616486338812-3d58e0e9e0c3?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
  ],
  custom: [
    "https://images.unsplash.com/photo-1452860606248-08befadbe6f8?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1518199266791-5375a575a556?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1464349095431-e9a21285b5cc?auto=format&fit=crop&w=800&q=80",
  ],
  contact: [
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1563861826100-9cb518e86a24?auto=format&fit=crop&w=800&q=80",
  ],
};

const SECTION_LABELS: Record<string, string> = {
  home: "OnCanvas Home",
  collections: "OnCanvas Collection",
  rooms: "Room Collection",
  "custom-design": "Custom Design",
  contact: "OnCanvas",
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function pathToId(path: string): string {
  return path.replace(/^\//, "").replace(/\//g, "-") || "index";
}

function sectionKey(path: string): string {
  const parts = path.split("/").filter(Boolean);
  return parts[0] ?? "home";
}

function hashIndex(path: string, index: number): number {
  let h = 0;
  const s = `${path}-${index}`;
  for (let i = 0; i < s.length; i++) h = (h + s.charCodeAt(i) * (i + 1)) % 9973;
  return h;
}

function buildProduct(
  path: string,
  name: string,
  index: number,
  categoryLabel: string,
): MockProduct & { pagePath: string } {
  const sk = sectionKey(path);
  const images = IMAGE_POOLS[sk] ?? IMAGE_POOLS.home;
  const image = images[index % images.length];
  const h = hashIndex(path, index);
  const price = 1599 + (h % 5200) + index * 149;
  const discountPct = 10 + (h % 20);
  const originalPrice = Math.round(price / (1 - discountPct / 100));
  const rating = 4.4 + (h % 6) / 10;
  const reviewCount = 28 + (h % 240);
  const badge = BADGES[h % BADGES.length];

  return {
    id: `sp-${pathToId(path)}-${index + 1}`,
    slug: slugify(`${path.split("/").pop()}-${name}`),
    name,
    price,
    originalPrice,
    rating: Math.round(rating * 10) / 10,
    reviewCount,
    category: categoryLabel,
    badge,
    image,
    description: `${name} — premium handcrafted wooden piece from OnCanvas, made in Bundi with precision detailing and natural grain finish.`,
    pagePath: path,
  };
}

function generateForPath(path: string): (MockProduct & { pagePath: string })[] {
  const seedPath = resolveSitePath(path);
  const names = SITE_PRODUCT_NAME_SEEDS[seedPath] ?? SITE_PRODUCT_NAME_SEEDS[path];
  if (!names?.length) return [];

  const sk = sectionKey(seedPath);
  const categoryLabel = SECTION_LABELS[sk] ?? "Wooden Decor";

  return names.map((name, index) => buildProduct(path, name, index, categoryLabel));
}

function buildCache(): (MockProduct & { pagePath: string })[] {
  const paths = new Set([
    ...Object.keys(SITE_PRODUCT_NAME_SEEDS),
    ...Object.keys(SITE_PATH_ALIASES),
  ]);
  return [...paths].flatMap((path) => generateForPath(path));
}

const _cache = buildCache();

export function getAllSiteProducts(): (MockProduct & { pagePath: string })[] {
  return _cache;
}

export function getProductsForSitePath(path: string): MockProduct[] {
  return getAllSiteProducts().filter((p) => p.pagePath === path);
}

export function getFeaturedForSitePath(path: string, count = 12): MockProduct[] {
  const all = getProductsForSitePath(path);
  return all.slice(0, Math.min(count, all.length));
}

export function getTrendingForSitePath(path: string, count = 4): MockProduct[] {
  const all = getProductsForSitePath(path);
  const trending = all.filter((p) => p.badge === "Trending" || p.badge === "Best Seller");
  return (trending.length >= count ? trending : all).slice(0, count);
}

export function getRecommendedForSitePath(path: string, count = 4): MockProduct[] {
  return [...getProductsForSitePath(path)].reverse().slice(0, count);
}

export const SITE_PRODUCTS: MockProduct[] = getAllSiteProducts().map(({ pagePath, ...p }) => p);
