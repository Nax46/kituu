export type ProductImageItem = { url: string; label: string };

export const DEFAULT_IMAGE_LABELS = ['Front', 'Left Side', 'Right Side', 'Back', 'Detail'] as const;

type ImageSource = {
  images?: unknown;
  image?: string;
  galleryImages?: string[];
};

function isLabeledImage(value: unknown): value is ProductImageItem {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  return Boolean(String(row.url || '').trim());
}

function labelForIndex(index: number): string {
  return DEFAULT_IMAGE_LABELS[index] ?? `View ${index + 1}`;
}

/** Normalize any stored/API shape into deduplicated labeled images. */
export function normalizeProductImages(source: ImageSource): ProductImageItem[] {
  const collected: ProductImageItem[] = [];

  if (Array.isArray(source.images) && source.images.length > 0) {
    const first = source.images[0];
    if (typeof first === 'string') {
      collected.push(
        ...(source.images as string[])
          .filter((url) => Boolean(String(url).trim()))
          .map((url, index) => ({ url: String(url).trim(), label: labelForIndex(index) })),
      );
    } else if (isLabeledImage(first)) {
      collected.push(
        ...(source.images as unknown[])
          .filter(isLabeledImage)
          .map((row, index) => ({
            url: String(row.url).trim(),
            label: String(row.label || '').trim() || labelForIndex(index),
          })),
      );
    }
  }

  const legacy = [source.image, ...(source.galleryImages || [])].filter(
    (url): url is string => Boolean(url && String(url).trim()),
  );

  for (const url of legacy) {
    const trimmed = String(url).trim();
    if (collected.some((item) => item.url === trimmed)) continue;
    collected.push({ url: trimmed, label: labelForIndex(collected.length) });
  }

  return dedupeLabeledImages(collected);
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

/** Keep legacy string fields in sync for backward-compatible reads. */
export function syncLegacyImageFields(images: ProductImageItem[]) {
  const normalized = dedupeLabeledImages(images);
  const urls = normalized.map((i) => i.url);
  return {
    images: normalized,
    image: urls[0] || '',
    galleryImages: urls.slice(1),
  };
}

export function productImageUrls(images: ProductImageItem[]): string[] {
  return images.map((i) => i.url);
}
