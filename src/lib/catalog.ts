import {
  products,
  getProductByNumericId,
  getRecommendedProducts,
  type Product,
  type ProductBadge,
} from "@/lib/data";
import { getMongoCatalogProducts } from "@/lib/liveCatalog";
import { rankProductsBySearch, type SearchOptions } from "@/lib/search";
import {
  primaryProductImage,
  resolveProductImages,
  type ProductImageItem,
} from "@/lib/productImages";
import { getAvailableStock } from "@/lib/stockStatus";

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
  const stock = Number(raw.stock) || 0;
  const reservedStock = Number(raw.reservedStock) || 0;
  const availableStock = getAvailableStock({ stock, reservedStock });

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
    stock,
    reservedStock,
    availableStock,
    inStock: availableStock > 0 && raw.isActive !== false,
  };
}

function productToStore(p: Product): StoreProduct {
  const images = resolveProductImages(p);
  const image = primaryProductImage(images);
  const stock = p.stock;
  const reservedStock = p.reservedStock ?? 0;
  const availableStock =
    stock != null ? getAvailableStock({ stock, reservedStock }) : p.availableStock;
  const inStock = stock != null ? (availableStock ?? 0) > 0 : (p.inStock ?? true);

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
    inStock,
    stock,
    reservedStock: stock != null ? reservedStock : p.reservedStock,
    availableStock,
  };
}

const STATIC_CATALOG: StoreProduct[] = products.map(productToStore);

/** Mongo seeded products use productId >= 10000; static data.ts uses 1–999. */
export const MONGO_PRODUCT_ID_MIN = 10000;

function buildMergedCatalog(): StoreProduct[] {
  const mongo = getMongoCatalogProducts().map(productToStore);
  const mongoImages = new Set(mongo.map((p) => p.image).filter(Boolean));
  const staticOnly = STATIC_CATALOG.filter((p) => !p.image || !mongoImages.has(p.image));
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

function findMongoByStaticProduct(staticProduct: Product): StoreProduct | undefined {
  if (!staticProduct.image) return undefined;
  return getCatalog().find(
    (p) =>
      p.image === staticProduct.image && Number(p.id) >= MONGO_PRODUCT_ID_MIN,
  );
}

/** Map legacy static URL ids (e.g. 272) → live Mongo productId (e.g. 10271). */
export function resolveProductApiId(id: string): string {
  const numeric = Number(id);
  if (Number.isNaN(numeric)) return id;
  if (numeric >= MONGO_PRODUCT_ID_MIN) return id;

  const catalog = getCatalog();
  const fromCatalog = catalog.find((p) => Number(p.id) === numeric);
  if (fromCatalog && Number(fromCatalog.id) >= MONGO_PRODUCT_ID_MIN) {
    return fromCatalog.id;
  }

  const fromData = getProductByNumericId(numeric);
  if (fromData) {
    const mongo = findMongoByStaticProduct(fromData);
    if (mongo) return mongo.id;
  }

  return id;
}

export function getProductById(id: string): StoreProduct | undefined {
  const catalog = getCatalog();
  const numeric = Number(id);
  if (!Number.isNaN(numeric)) {
    const fromCatalog = catalog.find((p) => Number(p.id) === numeric);
    if (fromCatalog) return fromCatalog;

    const fromData = getProductByNumericId(numeric);
    if (fromData) {
      const mongo = findMongoByStaticProduct(fromData);
      if (mongo) return mongo;
      return productToStore(fromData);
    }
  }
  return catalog.find((p) => p.id === id || p.slug === id);
}

export function getRelatedProducts(product: StoreProduct, limit = 4): StoreProduct[] {
  const source = getProductByNumericId(Number(product.id));
  return getRecommendedProducts(source, [Number(product.id)], limit).map(productToStore);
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
