import type { MockProduct, ProductBadge } from "@/lib/mockProducts";
import { products } from "@/lib/data";
import {
  resolveSitePath,
  SITE_PATH_ALIASES,
  SITE_PRODUCT_NAME_SEEDS,
} from "./siteCatalogData";

const BADGES: ProductBadge[] = ["New", "Trending", "Best Seller", "Limited Edition"];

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
  const source = products[hashIndex(path, index) % products.length];
  const h = hashIndex(path, index);
  const badge = BADGES[h % BADGES.length];

  return {
    id: String(source.id),
    slug: slugify(`${path.split("/").pop()}-${source.id}`),
    name,
    price: source.price,
    originalPrice: source.originalPrice,
    rating: source.rating ?? 4.5,
    reviewCount: source.reviewCount ?? 100,
    category: categoryLabel,
    subcategory: source.subcategory,
    badge,
    image: source.image ?? "/placeholder.jpg",
    description:
      source.description ??
      `${name}, premium handcrafted wooden piece from OnCanvas, made in Bundi with precision detailing.`,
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
