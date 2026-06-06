export interface StockInfo {
  stock?: number;
  availableStock?: number;
  inStock?: boolean;
}

export type StockDisplayLevel = "in_stock" | "low" | "critical" | "sold_out";

export function getStockLevel(product: StockInfo): StockDisplayLevel {
  const available = product.availableStock ?? product.stock ?? 0;
  if (available <= 0 || product.inStock === false) return "sold_out";
  if (available <= 9) return "critical";
  if (available <= 20) return "low";
  return "in_stock";
}

export function getStockLabel(product: StockInfo): string {
  const available = product.availableStock ?? product.stock ?? 0;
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
