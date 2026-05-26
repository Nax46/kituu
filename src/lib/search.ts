import type { StoreProduct } from "@/lib/catalog";

/** Single-letter search while typing (e.g. "l" → lamp, led, …) */
const MIN_TOKEN_LENGTH = 1;

/** Common query terms → extra words to match in catalog text */
const SEARCH_SYNONYMS: Record<string, string[]> = {
  lamp: ["lamps", "light", "lighting", "led"],
  lamps: ["lamp", "light", "lighting"],
  clock: ["clocks", "time", "wall clock"],
  clocks: ["clock", "time"],
  gift: ["gifts", "personalized", "present"],
  gifts: ["gift", "personalized"],
  decor: ["decoration", "decorative", "home decor"],
  art: ["wall art", "artwork", "panel"],
  frame: ["frames", "photo", "picture"],
  frames: ["frame", "photo"],
  temple: ["temples", "mandir", "puja"],
  temples: ["temple", "mandir"],
  wood: ["wooden"],
  wooden: ["wood"],
  diy: ["craft", "kit", "project"],
  office: ["desk", "workspace"],
  wall: ["hanging", "mount", "panel", "decor"],
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeSearchQuery(query: string): string[] {
  const normalized = normalizeText(query);
  if (!normalized) return [];
  return [...new Set(normalized.split(" ").filter((t) => t.length >= MIN_TOKEN_LENGTH))];
}

function expandToken(token: string): string[] {
  const variants = new Set<string>([token]);

  if (token.length > 3 && token.endsWith("s")) {
    variants.add(token.slice(0, -1));
  } else if (!token.endsWith("s")) {
    variants.add(`${token}s`);
  }

  if (token.length > 4 && token.endsWith("es")) {
    variants.add(token.slice(0, -2));
  }

  for (const synonym of SEARCH_SYNONYMS[token] ?? []) {
    variants.add(synonym);
    variants.add(normalizeText(synonym));
  }

  return [...variants];
}

function fieldScore(haystack: string, variants: string[]): number {
  let best = 0;
  for (const variant of variants) {
    if (!variant) continue;
    if (haystack === variant) best = Math.max(best, 100);
    else if (haystack.startsWith(variant)) best = Math.max(best, 75);
    else if (haystack.includes(variant)) best = Math.max(best, 40);
    else if (!variant.includes(" ") && new RegExp(`\\b${escapeRegExp(variant)}`).test(haystack)) {
      best = Math.max(best, 55);
    }
  }
  return best;
}

/** Loose match for single-word queries and partial typing */
function matchesTokenLoosely(combined: string, token: string): boolean {
  const variants = expandToken(token);
  if (variants.some((variant) => variant && combined.includes(variant))) {
    return true;
  }

  const words = combined.split(/\s+/).filter(Boolean);
  if (words.some((word) => word.startsWith(token))) {
    return true;
  }

  return variants.some(
    (variant) => variant.length > token.length && variant.startsWith(token),
  );
}

function looseRankProducts(catalog: StoreProduct[], tokens: string[]): StoreProduct[] {
  return catalog
    .map((product) => {
      const combined = normalizeText(
        [
          product.name,
          product.category,
          product.subcategory,
          product.collection,
          product.description,
          ...product.features,
        ]
          .filter(Boolean)
          .join(" "),
      );
      const hits = tokens.filter((token) => matchesTokenLoosely(combined, token)).length;
      return { product, hits };
    })
    .filter((entry) => entry.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map((entry) => entry.product);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function scoreProduct(product: StoreProduct, tokens: string[]): number {
  const name = normalizeText(product.name);
  const category = normalizeText(product.category);
  const subcategory = normalizeText(product.subcategory ?? "");
  const collection = normalizeText(product.collection ?? "");
  const description = normalizeText(product.description);
  const features = normalizeText(product.features.join(" "));
  const combined = [name, category, subcategory, collection, description, features].join(" ");

  let total = 0;

  for (const token of tokens) {
    const variants = expandToken(token);
    const tokenScore = Math.max(
      fieldScore(name, variants) * 1.2,
      fieldScore(category, variants),
      fieldScore(subcategory, variants),
      fieldScore(collection, variants),
      fieldScore(description, variants) * 0.6,
      fieldScore(features, variants) * 0.5,
      fieldScore(combined, variants) * 0.4,
    );

    if (tokenScore <= 0) return 0;
    total += tokenScore;
  }

  total += Math.min(product.reviewCount / 100, 5);
  if (product.badge === "Best Seller") total += 2;
  if (product.badge === "Trending") total += 1;

  return total;
}

export interface SearchOptions {
  /** Max results; omit for full list */
  limit?: number;
}

export function rankProductsBySearch(
  catalog: StoreProduct[],
  query: string,
  options: SearchOptions = {},
): StoreProduct[] {
  const tokens = tokenizeSearchQuery(query);
  if (tokens.length === 0) return [];

  const scored = catalog
    .map((product) => ({ product, score: scoreProduct(product, tokens) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  let ranked = scored.map((entry) => entry.product);

  if (ranked.length === 0) {
    ranked = looseRankProducts(catalog, tokens);
  }

  if (options.limit != null) {
    return ranked.slice(0, options.limit);
  }

  return ranked;
}

export function countSearchResults(catalog: StoreProduct[], query: string): number {
  return rankProductsBySearch(catalog, query).length;
}
