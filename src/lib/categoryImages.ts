import { products } from "@/lib/data";

export const PLACEHOLDER_CATEGORY_IMAGE = "/placeholder-category.jpg";

const CATEGORY_SLUGS = [
  "home-diy",
  "temples",
  "lamps",
  "home-decor",
  "office-decor",
  "personalized-gifts",
] as const;

/** First real product image under /products/{categorySlug}/ */
export function getCategoryCoverImage(categorySlug: string): string {
  const prefix = `/products/${categorySlug}/`;
  const match = products.find((p) => p.image?.startsWith(prefix));
  return match?.image ?? PLACEHOLDER_CATEGORY_IMAGE;
}

/** First real product image for a subcategory folder */
export function getSubcategoryCoverImage(parentSlug: string, childSlug: string): string {
  const prefix = `/products/${parentSlug}/${childSlug}/`;
  const match = products.find((p) => p.image?.startsWith(prefix));
  if (match?.image) return match.image;
  return getCategoryCoverImage(parentSlug);
}

export const CATEGORY_IMAGES: Record<string, string> = Object.fromEntries(
  CATEGORY_SLUGS.map((slug) => [slug, getCategoryCoverImage(slug)]),
);
