import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getApiUrl } from "@/lib/api";
import type { Product } from "@/lib/data";
import { setMongoCatalogProducts } from "@/lib/liveCatalog";
import { mapRawToStoreProduct } from "@/lib/catalog";

interface CatalogContextValue {
  refreshCatalog: () => Promise<void>;
  isLoading: boolean;
  /** Bumps when Mongo catalog is refreshed so product pages re-resolve. */
  catalogRevision: number;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

function mapApiProduct(raw: Record<string, unknown>): Product {
  const store = mapRawToStoreProduct(raw);
  return {
    id: Number(store.id),
    name: store.name,
    price: store.price,
    originalPrice: store.originalPrice,
    category: store.category,
    subcategory: store.subcategory || "",
    image: store.image,
    images: store.images,
    description: store.description,
    rating: store.rating,
    reviewCount: store.reviewCount,
    badge: store.badge,
    stock: store.stock,
    reservedStock: store.reservedStock,
    availableStock: store.availableStock,
    inStock: store.inStock,
  };
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const [catalogRevision, setCatalogRevision] = useState(0);

  const refreshCatalog = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${getApiUrl()}/products`);
      const json = await res.json();
      const list = Array.isArray(json.data) ? json.data : Array.isArray(json) ? json : [];
      const mapped = (list as Record<string, unknown>[]).map(mapApiProduct).filter((p) => p.id);
      setMongoCatalogProducts(mapped);
      setCatalogRevision((n) => n + 1);
    } catch {
      setMongoCatalogProducts([]);
      setCatalogRevision((n) => n + 1);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  return (
    <CatalogContext.Provider value={{ refreshCatalog, isLoading, catalogRevision }}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used within CatalogProvider");
  return ctx;
}
