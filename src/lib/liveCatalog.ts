import type { Product } from "@/lib/data";

let mongoProducts: Product[] = [];

export function setMongoCatalogProducts(items: Product[]) {
  mongoProducts = items;
}

export function getMongoCatalogProducts(): Product[] {
  return mongoProducts;
}
