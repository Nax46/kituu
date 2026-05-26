import type { MockProduct, ProductBadge } from "@/lib/mockProducts";
import {
  products,
  filterProductsByCategoryPath,
  getRecommendedProducts,
  type Product,
} from "@/lib/data";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function productToMock(p: Product, pagePath: string): MockProduct & { pagePath: string } {
  return {
    id: String(p.id),
    slug: slugify(`${p.subcategory}-${p.name}-${p.id}`),
    name: p.name,
    price: p.price,
    originalPrice: p.originalPrice,
    rating: p.rating ?? 4.5,
    reviewCount: p.reviewCount ?? 100,
    category: p.category,
    subcategory: p.subcategory,
    badge: p.badge as ProductBadge | undefined,
    image: p.image ?? "/placeholder.jpg",
    description: p.description ?? `${p.name} from OnCanvas.`,
    pagePath,
  };
}

/** Products assigned to a category route (parent = all in category, sub = filtered) */
export function getProductsForPagePath(path: string): MockProduct[] {
  return filterProductsByCategoryPath(path).map((p) => productToMock(p, path));
}

export function getFeaturedForPath(path: string, count = 12): MockProduct[] {
  const all = getProductsForPagePath(path);
  return all.slice(0, Math.min(count, all.length));
}

export function getTrendingForPath(path: string, count = 4): MockProduct[] {
  const all = getProductsForPagePath(path);
  const trending = all.filter((p) => p.badge === "Trending" || p.badge === "Best Seller");
  const pool = trending.length >= count ? trending : all;
  return pool.slice(0, count);
}

export function getRecommendedForPath(path: string, count = 8): MockProduct[] {
  const pageProducts = getProductsForPagePath(path);
  const excludeIds = pageProducts.map((p) => Number(p.id));
  const anchor = pageProducts[0]
    ? products.find((p) => p.id === Number(pageProducts[0].id))
    : undefined;

  const recommended = getRecommendedProducts(anchor, excludeIds, count);
  return recommended.map((p) => productToMock(p, path));
}

export const CATEGORY_PRODUCTS: MockProduct[] = products.map((p) =>
  productToMock(p, "/categories"),
);
