import type { MockProduct } from "@/lib/mockProducts";
import { getAllProducts, type StoreProduct } from "@/lib/catalog";
import { mockProductFromStore } from "@/lib/catalogUtils";
import { slugToCategoryLabel, slugToSubcategoryLabel } from "@/lib/data";

export type CategoryMockProduct = MockProduct & { pagePath: string };

function filterStoreProductsByPath(path: string): StoreProduct[] {
  const parts = path.replace(/^\/categories\/?/, "").split("/").filter(Boolean);
  let list = getAllProducts();
  if (parts.length === 0) return list;
  const catLabel = slugToCategoryLabel(parts[0]);
  if (!catLabel) return [];
  list = list.filter((p) => p.category === catLabel);
  if (parts.length >= 2) {
    const subLabel = slugToSubcategoryLabel(parts[1]);
    list = list.filter(
      (p) => (p.subcategory ?? "").toLowerCase() === subLabel.toLowerCase(),
    );
  }
  return list;
}

function storeToCategoryMock(p: StoreProduct, pagePath: string): CategoryMockProduct {
  return { ...mockProductFromStore(p), pagePath };
}

/** Products for a category route — uses live Mongo catalog (not static ids). */
export function getProductsForPagePath(path: string): CategoryMockProduct[] {
  return filterStoreProductsByPath(path).map((p) => storeToCategoryMock(p, path));
}

export function getFeaturedForPath(path: string, count = 12): CategoryMockProduct[] {
  const all = getProductsForPagePath(path);
  return all.slice(0, Math.min(count, all.length));
}

export function getTrendingForPath(path: string, count = 4): CategoryMockProduct[] {
  const all = getProductsForPagePath(path);
  const trending = all.filter((p) => p.badge === "Trending" || p.badge === "Best Seller");
  const pool = trending.length >= count ? trending : all;
  return pool.slice(0, count);
}

export function getRecommendedForPath(path: string, count = 8): CategoryMockProduct[] {
  const pageProducts = filterStoreProductsByPath(path);
  const exclude = new Set(pageProducts.map((p) => p.id));
  const anchor = pageProducts[0];
  const pool = getAllProducts().filter((p) => !exclude.has(p.id));

  if (!anchor) {
    return pool.slice(0, count).map((p) => storeToCategoryMock(p, path));
  }

  const sameSub = pool.filter(
    (p) => p.subcategory === anchor.subcategory && p.category === anchor.category,
  );
  const sameCat = pool.filter(
    (p) => p.category === anchor.category && p.subcategory !== anchor.subcategory,
  );
  const merged = [...sameSub, ...sameCat, ...pool];
  const seen = new Set<string>();
  const picked: StoreProduct[] = [];
  for (const p of merged) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    picked.push(p);
    if (picked.length >= count) break;
  }
  return picked.map((p) => storeToCategoryMock(p, path));
}
