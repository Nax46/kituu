import type { MockProduct, ProductBadge } from "@/lib/mockProducts";
import { PRODUCT_NAME_SEEDS } from "./categoryCatalogData";

const BADGES: ProductBadge[] = ["New", "Trending", "Best Seller", "Limited Edition"];

const IMAGE_POOLS: Record<string, string[]> = {
  "wooden-wall-art": [
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1452860606248-08befadbe6f8?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
  ],
  "wooden-lamps": [
    "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1524485477736-a909f736efeb?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1565814329452-4d697a949f34?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1494438639947-1aeb0ead21d7?auto=format&fit=crop&w=800&q=80",
  ],
  "home-decor": [
    "https://images.unsplash.com/photo-1616486338812-3d58e0e9e0c3?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1618221197210-5fe695e511c2?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1615529328331-f8917597711f?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1616486338812-3d58e0e9e0c3?auto=format&fit=crop&w=800&q=80",
  ],
  "office-decor": [
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80",
  ],
  "wooden-clocks": [
    "https://images.unsplash.com/photo-1563861826100-9cb518e86a24?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1563861826100-9cb518e86a24?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=800&q=80",
  ],
  "personalized-gifts": [
    "https://images.unsplash.com/photo-1518199266791-5375a575a556?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1464349095431-e9a21285b5cc?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1549465220-1a8b9238bd345a?auto=format&fit=crop&w=800&q=80",
  ],
  categories: [
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1563861826100-9cb518e86a24?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1518199266791-5375a575a556?auto=format&fit=crop&w=800&q=80",
  ],
};

const CATEGORY_LABELS: Record<string, string> = {
  "wooden-wall-art": "Wooden Wall Art",
  "wooden-lamps": "Wooden Lamps",
  "home-decor": "Home Decor",
  "office-decor": "Office Decor",
  "wooden-clocks": "Wooden Clocks",
  "personalized-gifts": "Personalized Gifts",
  categories: "OnCanvas Collection",
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function pathToId(path: string): string {
  return path.replace(/^\/categories\/?/, "").replace(/\//g, "-") || "index";
}

function parentKey(path: string): string {
  if (path === "/categories") return "categories";
  const parts = path.replace(/^\/categories\/?/, "").split("/");
  return parts[0] ?? "categories";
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
  const pk = parentKey(path);
  const images = IMAGE_POOLS[pk] ?? IMAGE_POOLS.categories;
  const image = images[index % images.length];
  const h = hashIndex(path, index);
  const price = 1499 + (h % 5500) + index * 137;
  const discountPct = 12 + (h % 18);
  const originalPrice = Math.round(price / (1 - discountPct / 100));
  const rating = 4.4 + (h % 6) / 10;
  const reviewCount = 24 + (h % 220);
  const badge = BADGES[h % BADGES.length];
  const id = `cp-${pathToId(path)}-${index + 1}`;
  const subLabel = path.split("/").pop()?.replace(/-/g, " ") ?? categoryLabel;

  return {
    id,
    slug: slugify(`${subLabel}-${name}`),
    name,
    price,
    originalPrice,
    rating: Math.round(rating * 10) / 10,
    reviewCount,
    category: categoryLabel,
    badge,
    image,
    description: `${name} — premium handcrafted ${categoryLabel.toLowerCase()} with precision CNC detailing, natural grain finish, and secure packaging from our Bundi workshop.`,
    pagePath: path,
  };
}

function generateForPath(path: string): (MockProduct & { pagePath: string })[] {
  const names = PRODUCT_NAME_SEEDS[path];
  if (!names?.length) return [];

  const pk = parentKey(path);
  const categoryLabel = CATEGORY_LABELS[pk] ?? "Wooden Decor";

  return names.map((name, index) => buildProduct(path, name, index, categoryLabel));
}

let _cache: (MockProduct & { pagePath: string })[] | null = null;

export function getAllCategoryProducts(): (MockProduct & { pagePath: string })[] {
  if (!_cache) {
    _cache = Object.keys(PRODUCT_NAME_SEEDS).flatMap((path) => generateForPath(path));
  }
  return _cache;
}

export function getProductsForPagePath(path: string): MockProduct[] {
  return getAllCategoryProducts().filter((p) => p.pagePath === path);
}

export function getFeaturedForPath(path: string, count = 10): MockProduct[] {
  const all = getProductsForPagePath(path);
  return all.slice(0, Math.min(count, all.length));
}

export function getTrendingForPath(path: string, count = 4): MockProduct[] {
  const all = getProductsForPagePath(path);
  const trending = all.filter((p) => p.badge === "Trending" || p.badge === "Best Seller");
  const pool = trending.length >= count ? trending : all;
  return pool.slice(0, count);
}

export function getRecommendedForPath(path: string, count = 4): MockProduct[] {
  const all = getProductsForPagePath(path);
  return [...all].reverse().slice(0, count);
}

/** All category-page products merged into the global catalog */
export const CATEGORY_PRODUCTS: MockProduct[] = getAllCategoryProducts().map(
  ({ pagePath, ...product }) => {
    const parts = pagePath.replace(/^\/categories\/?/, "").split("/");
    const subcategory =
      parts.length > 1
        ? parts[1]
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ")
        : undefined;
    return { ...product, subcategory };
  },
);
