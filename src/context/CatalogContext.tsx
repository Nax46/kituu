import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getApiUrl } from "@/lib/api";
import type { Product } from "@/lib/data";
import { setMongoCatalogProducts } from "@/lib/liveCatalog";

interface CatalogContextValue {
  refreshCatalog: () => Promise<void>;
  isLoading: boolean;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

function mapApiProduct(raw: Record<string, unknown>): Product {
  const id = Number(raw.id ?? raw.productId);
  let badge: Product["badge"];
  const b = raw.badge as string | undefined;
  if (b === "Best Seller" || b === "Trending" || b === "New" || b === "Limited Edition") {
    badge = b;
  } else if (raw.isBestSeller) badge = "Best Seller";
  else if (raw.isTrending) badge = "Trending";
  else if (raw.isFeatured) badge = "New";

  return {
    id,
    name: String(raw.name || ""),
    price: Number(raw.price) || 0,
    originalPrice: raw.originalPrice != null ? Number(raw.originalPrice) : undefined,
    category: String(raw.category || ""),
    subcategory: String(raw.subcategory || ""),
    image: String(raw.image || ""),
    description: String(raw.description || raw.shortDescription || ""),
    rating: Number(raw.rating) || 4.5,
    reviewCount: Number(raw.reviewCount) || 0,
    badge,
  };
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);

  const refreshCatalog = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${getApiUrl()}/products`);
      const json = await res.json();
      const list = Array.isArray(json.data) ? json.data : Array.isArray(json) ? json : [];
      const mapped = (list as Record<string, unknown>[]).map(mapApiProduct).filter((p) => p.id);
      setMongoCatalogProducts(mapped);
    } catch {
      setMongoCatalogProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  return (
    <CatalogContext.Provider value={{ refreshCatalog, isLoading }}>{children}</CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used within CatalogProvider");
  return ctx;
}
