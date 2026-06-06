import {
  products,
  getProductByNumericId,
  getRecommendedProducts,
  type Product,
  type ProductBadge,
} from "@/lib/data";
import { getMongoCatalogProducts } from "@/lib/liveCatalog";
import { getProductsForPagePath } from "@/lib/categoryProducts";
import { rankProductsBySearch, type SearchOptions } from "@/lib/search";
import {
  primaryProductImage,
  resolveProductImages,
  type ProductImageItem,
} from "@/lib/productImages";

export type { ProductImageItem };

export type { ProductBadge };

export interface StoreProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  category: string;
  subcategory?: string;
  collection?: string;
  badge?: ProductBadge;
  image: string;
  images: ProductImageItem[];
  /** Legacy extra URLs — used when `images` is incomplete. */
  galleryImages?: string[];
  description: string;
  features: string[];
  inStock: boolean;
  stock?: number;
  reservedStock?: number;
  availableStock?: number;
}

export type SortOption =
  | "price-asc"
  | "price-desc"
  | "newest"
  | "popular"
  | "rating";

export interface ProductFilters {
  priceMin?: number;
  priceMax?: number;
  category?: string;
  subcategory?: string;
  collection?: string;
  minRating?: number;
  badge?: ProductBadge | "New" | "Trending" | "Best Seller";
}

/** Map API / Mongo record to storefront product (single source of truth for images). */
export function mapRawToStoreProduct(raw: Record<string, unknown>): StoreProduct {
  const id = Number(raw.id ?? raw.productId);
  const images = resolveProductImages({
    images: raw.images,
    image: raw.image != null ? String(raw.image) : undefined,
    galleryImages: Array.isArray(raw.galleryImages)
      ? (raw.galleryImages as string[])
      : undefined,
  });
  const image = primaryProductImage(images);

  let badge: ProductBadge | undefined;
  const b = raw.badge as string | undefined;
  if (b === "Best Seller" || b === "Trending" || b === "New" || b === "Limited Edition") {
    badge = b;
  } else if (raw.isBestSeller) badge = "Best Seller";
  else if (raw.isTrending) badge = "Trending";
  else if (raw.isFeatured) badge = "New";

  const price = Number(raw.price) || 0;
  const originalPrice =
    raw.originalPrice != null ? Number(raw.originalPrice) : undefined;

  return {
    id: String(id),
    slug: String(raw.slug || `product-${id}`),
    name: String(raw.name || ""),
    price,
    originalPrice,
    rating: Number(raw.rating) || 4.5,
    reviewCount: Number(raw.reviewCount) || 0,
    category: String(raw.category || ""),
    subcategory: String(raw.subcategory || ""),
    collection:
      badge === "Best Seller"
        ? "Best Selling Collection"
        : badge === "Trending"
          ? "Trending Collection"
          : badge === "New"
            ? "Minimal Collection"
            : "Premium Collection",
    badge,
    image,
    images,
    galleryImages: Array.isArray(raw.galleryImages)
      ? (raw.galleryImages as string[])
      : images.slice(1).map((i) => i.url),
    description: String(raw.description || raw.shortDescription || ""),
    features: [
      "Handcrafted in Bundi, Rajasthan",
      "Premium quality wood finish",
      "Precision CNC detailing",
      "Secure packaging for safe delivery",
    ],
    inStock:
      (Number(raw.availableStock ?? raw.stock) || 0) > 0 &&
      raw.inStock !== false &&
      raw.isActive !== false,
    stock: Number(raw.stock) || 0,
    reservedStock: Number(raw.reservedStock) || 0,
    availableStock: Number(
      raw.availableStock ?? Math.max(0, (Number(raw.stock) || 0) - (Number(raw.reservedStock) || 0)),
    ),
  };
}

function productToStore(p: Product): StoreProduct {
  const images = resolveProductImages(p);
  const image = primaryProductImage(images);
  return {
    id: String(p.id),
    slug: `product-${p.id}`,
    name: p.name,
    price: p.price,
    originalPrice: p.originalPrice,
    rating: p.rating ?? 4.5,
    reviewCount: p.reviewCount ?? 100,
    category: p.category,
    subcategory: p.subcategory,
    collection:
      p.badge === "Best Seller"
        ? "Best Selling Collection"
        : p.badge === "Trending"
          ? "Trending Collection"
          : p.badge === "New"
            ? "Minimal Collection"
            : "Premium Collection",
    badge: p.badge,
    image,
    images,
    description: p.description ?? `${p.name} from OnCanvas.`,
    features: [
      "Handcrafted in Bundi, Rajasthan",
      "Premium quality wood finish",
      "Precision CNC detailing",
      "Secure packaging for safe delivery",
    ],
    inStock: true,
  };
}

const STATIC_CATALOG: StoreProduct[] = products.map(productToStore);

function buildMergedCatalog(): StoreProduct[] {
  const mongo = getMongoCatalogProducts().map(productToStore);
  const mongoIds = new Set(mongo.map((p) => p.id));
  const staticOnly = STATIC_CATALOG.filter((p) => !mongoIds.has(p.id));
  return [...mongo, ...staticOnly];
}

function getCatalog(): StoreProduct[] {
  return buildMergedCatalog();
}

export const ALL_CATEGORIES = [...new Set([...STATIC_CATALOG, ...getMongoCatalogProducts().map(productToStore)].map((p) => p.category))].sort();
export const ALL_COLLECTIONS = [...new Set(getCatalog().map((p) => p.collection).filter(Boolean))] as string[];

export function getAllProducts(): StoreProduct[] {
  return getCatalog();
}

export function getProductById(id: string): StoreProduct | undefined {
  const catalog = getCatalog();
  const numeric = Number(id);
  if (!Number.isNaN(numeric)) {
    const fromCatalog = catalog.find((p) => Number(p.id) === numeric);
    if (fromCatalog) return fromCatalog;
    const fromData = getProductByNumericId(numeric);
    if (fromData) return productToStore(fromData);
  }
  return catalog.find((p) => p.id === id || p.slug === id);
}

export function getRelatedProducts(product: StoreProduct, limit = 4): StoreProduct[] {
  const source = getProductByNumericId(Number(product.id));
  return getRecommendedProducts(source, [Number(product.id)], limit).map(productToStore);
}

export function getProductsByPagePath(path: string): StoreProduct[] {
  return getProductsForPagePath(path).map((p) => getProductById(p.id)!);
}

export function filterAndSortProducts(
  filters: ProductFilters,
  sort: SortOption = "popular",
): StoreProduct[] {
  let list = [...getCatalog()];

  if (filters.category) {
    list = list.filter((p) => p.category === filters.category);
  }
  if (filters.subcategory) {
    list = list.filter((p) => p.subcategory === filters.subcategory);
  }
  if (filters.collection) {
    list = list.filter((p) => p.collection === filters.collection);
  }
  if (filters.priceMin != null) {
    list = list.filter((p) => p.price >= filters.priceMin!);
  }
  if (filters.priceMax != null) {
    list = list.filter((p) => p.price <= filters.priceMax!);
  }
  if (filters.minRating != null) {
    list = list.filter((p) => p.rating >= filters.minRating!);
  }
  if (filters.badge) {
    list = list.filter((p) => p.badge === filters.badge);
  }

  switch (sort) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "newest":
      list.sort((a, b) => (a.badge === "New" ? -1 : 1) - (b.badge === "New" ? -1 : 1));
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating);
      break;
    case "popular":
    default:
      list.sort((a, b) => b.reviewCount - a.reviewCount);
  }

  return list;
}

export function searchProducts(query: string, options?: SearchOptions): StoreProduct[] {
  return rankProductsBySearch(getCatalog(), query, { limit: options?.limit ?? 12 });
}

export function searchAllProducts(query: string): StoreProduct[] {
  return rankProductsBySearch(getCatalog(), query);
}

export function countSearchResults(query: string): number {
  return rankProductsBySearch(getCatalog(), query).length;
}
