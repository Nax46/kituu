export interface StockInfo {
  stock?: number;
  reservedStock?: number;
  availableStock?: number;
  inStock?: boolean;
  isActive?: boolean;
}

export type StockDisplayLevel = "in_stock" | "low" | "critical" | "sold_out";

export function getAvailableStock(product: StockInfo): number {
  const stock = Math.max(0, Number(product.stock) || 0);
  const reserved = Math.max(0, Number(product.reservedStock) || 0);
  if (product.stock != null && !Number.isNaN(Number(product.stock))) {
    return Math.max(0, stock - reserved);
  }
  const derived = stock - reserved;
  const fallback = product.availableStock ?? derived;
  return Math.max(0, Number(fallback) || 0);
}

export function isSoldOut(product: StockInfo): boolean {
  return getAvailableStock(product) <= 0;
}

export function getStockLevel(product: StockInfo): StockDisplayLevel {
  const available = getAvailableStock(product);
  if (available <= 0) return "sold_out";
  if (available <= 9) return "critical";
  if (available <= 20) return "low";
  return "in_stock";
}

export function getStockLabel(product: StockInfo): string {
  const available = getAvailableStock(product);
  const level = getStockLevel(product);
  switch (level) {
    case "in_stock":
      return "✓ In Stock";
    case "low":
      return `⚠ Only ${available} Left`;
    case "critical":
      return `🔥 Only ${available} Left`;
    case "sold_out":
      return "❌ Sold Out";
    default:
      return "";
  }
}

export function getStockBadgeClass(level: StockDisplayLevel): string {
  switch (level) {
    case "in_stock":
      return "bg-emerald-50 text-emerald-800";
    case "low":
      return "bg-amber-50 text-amber-800";
    case "critical":
      return "bg-orange-50 text-orange-800";
    case "sold_out":
      return "bg-red-50 text-red-700";
    default:
      return "bg-muted text-muted-foreground";
  }
}
