const DEFAULT_IMAGE_LABELS = ["Front", "Left Side", "Right Side", "Back", "Detail"];

function isLabeledImage(value) {
  if (!value || typeof value !== "object") return false;
  return Boolean(String(value.url || "").trim());
}

function labelForIndex(index) {
  return DEFAULT_IMAGE_LABELS[index] ?? `View ${index + 1}`;
}

function normalizeProductImages(source) {
  const collected = [];

  if (Array.isArray(source.images) && source.images.length > 0) {
    const first = source.images[0];
    if (typeof first === "string") {
      collected.push(
        ...source.images
          .filter((url) => Boolean(String(url).trim()))
          .map((url, index) => ({ url: String(url).trim(), label: labelForIndex(index) }))
      );
    } else if (isLabeledImage(first)) {
      collected.push(
        ...source.images
          .filter(isLabeledImage)
          .map((row, index) => ({
            url: String(row.url).trim(),
            label: String(row.label || "").trim() || labelForIndex(index),
          }))
      );
    }
  }

  const legacy = [source.image, ...(source.galleryImages || [])].filter((url) =>
    Boolean(url && String(url).trim())
  );

  for (const url of legacy) {
    const trimmed = String(url).trim();
    if (collected.some((item) => item.url === trimmed)) continue;
    collected.push({ url: trimmed, label: labelForIndex(collected.length) });
  }

  return dedupeLabeledImages(collected);
}

function dedupeLabeledImages(items) {
  const seen = new Set();
  const result = [];
  for (const item of items) {
    const url = String(item.url).trim();
    if (!url || seen.has(url)) continue;
    seen.add(url);
    result.push({
      url,
      label: String(item.label || "").trim() || labelForIndex(result.length),
    });
  }
  return result;
}

function syncLegacyImageFields(images) {
  const normalized = dedupeLabeledImages(images);
  const urls = normalized.map((i) => i.url);
  return {
    images: normalized,
    image: urls[0] || "",
    galleryImages: urls.slice(1),
  };
}

module.exports = {
  normalizeProductImages,
  dedupeLabeledImages,
  syncLegacyImageFields,
};
