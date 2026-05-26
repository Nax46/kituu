/** Product helpers backed by real catalog in data.ts */

import { products } from "@/lib/data";

export type ProductBadge = "New" | "Trending" | "Best Seller" | "Limited Edition";

export interface MockProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  category: string;
  subcategory?: string;
  badge?: ProductBadge;
  image: string;
  description: string;
}

function toMock(p: (typeof products)[0]): MockProduct {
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
    badge: p.badge,
    image: p.image ?? "/placeholder.jpg",
    description: p.description ?? `${p.name} from OnCanvas.`,
  };
}

const MOCK_LIST = products.map(toMock);

export const MOCK_PRODUCTS: MockProduct[] = MOCK_LIST;

export const getFeaturedProducts = () => MOCK_LIST.slice(0, 12);

export const getTrendingProducts = () =>
  MOCK_LIST.filter((p) => p.badge === "Trending" || p.badge === "Best Seller").slice(0, 8);

export const getNewArrivals = () =>
  MOCK_LIST.filter((p) => p.badge === "New")
    .concat(MOCK_LIST.filter((p) => p.badge !== "New"))
    .slice(0, 8);

export const getBestSellers = () =>
  MOCK_LIST.filter((p) => p.badge === "Best Seller")
    .concat(MOCK_LIST)
    .slice(0, 8);
