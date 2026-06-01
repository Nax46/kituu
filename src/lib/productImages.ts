export type ProductImageItem = { url: string; label: string };

export const PRODUCT_IMAGE_SLOTS = [
  { key: 'front', formLabel: 'Front Image', storeLabel: 'Front' },
  { key: 'left', formLabel: 'Left Side Image', storeLabel: 'Left Side' },
  { key: 'right', formLabel: 'Right Side Image', storeLabel: 'Right Side' },
  { key: 'back', formLabel: 'Back Image', storeLabel: 'Back', optional: true },
  { key: 'detail', formLabel: 'Detail Image', storeLabel: 'Detail', optional: true },
] as const;

export type ProductImageSlotKey = (typeof PRODUCT_IMAGE_SLOTS)[number]['key'];

const PLACEHOLDER = '/placeholder.jpg';
const DEFAULT_LABELS = ['Front', 'Left Side', 'Right Side', 'Back', 'Detail'] as const;

function isLabeledImage(value: unknown): value is ProductImageItem {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  return Boolean(String(row.url || '').trim());
}

function labelForIndex(index: number): string {
  return DEFAULT_LABELS[index] ?? `View ${index + 1}`;
}

export function dedupeLabeledImages(items: ProductImageItem[]): ProductImageItem[] {
  const seen = new Set<string>();
  const result: ProductImageItem[] = [];
  for (const item of items) {
    const url = String(item.url).trim();
    if (!url || seen.has(url)) continue;
    seen.add(url);
    result.push({
      url,
      label: String(item.label || '').trim() || labelForIndex(result.length),
    });
  }
  return result;
}

/** @deprecated Use dedupeLabeledImages — kept for transitional imports. */
export function dedupeImages(urls: string[]): string[] {
  return dedupeLabeledImages(urls.map((url, index) => ({ url, label: labelForIndex(index) }))).map(
    (i) => i.url,
  );
}

/** Build a labeled gallery from API/static product fields. */
export function resolveProductImages(input: {
  images?: unknown;
  image?: string;
  galleryImages?: string[];
}): ProductImageItem[] {
  const normalized = normalizeProductImages(input);
  return normalized.length > 0 ? normalized : [{ url: PLACEHOLDER, label: 'Front' }];
}

const PRODUCT_PAGE_THUMB_LABELS = ['Front', 'Left Side', 'Right Side'] as const;
const PRODUCT_PAGE_THUMB_COUNT = 3;

/**
 * Product detail page gallery — always returns 3 thumbnails.
 * Uses real `images` when present; pads with the primary image so the strip is always visible.
 * Intentionally allows duplicate URLs (dedupe would hide the strip).
 */
export function getProductPageGalleryImages(product: {
  images?: unknown;
  image?: string;
  galleryImages?: string[];
}): ProductImageItem[] {
  const resolved = resolveProductImages(product);
  const primaryUrl =
    resolved[0]?.url || String(product.image || '').trim() || PLACEHOLDER;

  if (resolved.length >= PRODUCT_PAGE_THUMB_COUNT) {
    return resolved;
  }

  return PRODUCT_PAGE_THUMB_LABELS.map((label, index) => ({
    url: resolved[index]?.url || primaryUrl,
    label: resolved[index]?.label || label,
  }));
}

/** @deprecated Use getProductPageGalleryImages on the product detail page. */
export function buildProductGallery(product: {
  images?: unknown;
  image?: string;
  galleryImages?: string[];
}): ProductImageItem[] {
  return getProductPageGalleryImages(product);
}

function normalizeProductImages(input: {
  images?: unknown;
  image?: string;
  galleryImages?: string[];
}): ProductImageItem[] {
  const collected: ProductImageItem[] = [];

  if (Array.isArray(input.images) && input.images.length > 0) {
    const first = input.images[0];
    if (typeof first === 'string') {
      collected.push(
        ...(input.images as string[])
          .filter((url) => Boolean(String(url).trim()))
          .map((url, index) => ({ url: String(url).trim(), label: labelForIndex(index) })),
      );
    } else if (isLabeledImage(first)) {
      collected.push(
        ...(input.images as unknown[])
          .filter(isLabeledImage)
          .map((row, index) => ({
            url: String(row.url).trim(),
            label: String(row.label || '').trim() || labelForIndex(index),
          })),
      );
    }
  }

  const legacy = [input.image, ...(input.galleryImages || [])].filter(
    (url): url is string => Boolean(url && String(url).trim()),
  );

  for (const url of legacy) {
    const trimmed = String(url).trim();
    if (collected.some((item) => item.url === trimmed)) continue;
    collected.push({ url: trimmed, label: labelForIndex(collected.length) });
  }

  return dedupeLabeledImages(collected);
}

export function primaryProductImage(images: ProductImageItem[] | string[]): string {
  if (images.length === 0) return PLACEHOLDER;
  const first = images[0];
  if (typeof first === 'string') return first || PLACEHOLDER;
  return first.url || PLACEHOLDER;
}

export function slotsFromLabeledImages(
  images: ProductImageItem[],
): Record<ProductImageSlotKey, string> {
  const byLabel = new Map(images.map((i) => [i.label.toLowerCase(), i.url]));
  const pick = (...labels: string[]) => {
    for (const label of labels) {
      const url = byLabel.get(label.toLowerCase());
      if (url) return url;
    }
    return '';
  };

  return {
    front: pick('Front') || images[0]?.url || '',
    left: pick('Left Side', 'Left') || images[1]?.url || '',
    right: pick('Right Side', 'Right') || images[2]?.url || '',
    back: pick('Back') || images[3]?.url || '',
    detail: pick('Detail', 'Close-up', 'Close up') || images[4]?.url || '',
  };
}

export function labeledImagesFromSlots(
  slots: Record<ProductImageSlotKey, string>,
): ProductImageItem[] {
  return dedupeLabeledImages(
    PRODUCT_IMAGE_SLOTS.map(({ key, storeLabel }) => {
      const url = String(slots[key] || '').trim();
      return url ? { url, label: storeLabel } : null;
    }).filter((item): item is ProductImageItem => item !== null),
  );
}
