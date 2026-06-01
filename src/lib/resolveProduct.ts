import { getProductByNumericId, products, type Product } from "@/lib/data";
import { getProductById, type StoreProduct } from "@/lib/catalog";
import type { MockProduct } from "@/lib/mockProducts";
import { primaryProductImage, resolveProductImages } from "@/lib/productImages";

function dataToStore(p: Product): StoreProduct {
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
    collection: "Premium Collection",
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

/** Resolve a product for quick view, cart, and detail pages */
export function resolveProduct(id: string | null | undefined): StoreProduct | null {
  if (!id) return null;

  const fromCatalog = getProductById(id);
  if (fromCatalog) return fromCatalog;

  const numeric = Number(id);
  if (!Number.isNaN(numeric)) {
    const fromData = getProductByNumericId(numeric);
    if (fromData) return dataToStore(fromData);
  }

  return null;
}

export function resolveMockProduct(id: string): MockProduct | null {
  const store = resolveProduct(id);
  if (!store) return null;
  return {
    id: store.id,
    slug: store.slug,
    name: store.name,
    price: store.price,
    originalPrice: store.originalPrice,
    rating: store.rating,
    reviewCount: store.reviewCount,
    category: store.category,
    subcategory: store.subcategory,
    badge: store.badge,
    image: store.image,
    description: store.description,
  };
}
