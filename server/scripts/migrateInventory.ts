/**
 * Sync availableStock + inStock for every product in MongoDB.
 * Run: npm run migrate:inventory (from server/)
 */
import dotenv from 'dotenv';
import path from 'path';
import connectDB from '../lib/db';
import Product from '../models/Product';
import { syncStockFields } from '../services/inventoryService';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function main() {
  const db = await connectDB();
  if (!db) {
    console.error('Database unavailable. Set MONGO_URI in server/.env');
    process.exit(1);
  }

  const products = await Product.find({});
  let updated = 0;

  for (const product of products) {
    const before = {
      stock: product.stock,
      reservedStock: product.reservedStock,
      availableStock: product.availableStock,
      inStock: product.inStock,
    };
    syncStockFields(product);
    const changed =
      before.availableStock !== product.availableStock || before.inStock !== product.inStock;
    if (changed) {
      await product.save();
      updated += 1;
      console.log(
        `[${product.productId}] ${product.name}: stock=${product.stock} reserved=${product.reservedStock} available=${product.availableStock} inStock=${product.inStock}`,
      );
    }
  }

  console.log(`\nMigrated ${updated} / ${products.length} products.`);

  const samples = await Product.find({
    productId: { $in: [10271, 10263, 10267] },
  }).select('name productId stock reservedStock availableStock inStock');

  console.log('\nSample products:');
  for (const p of samples) {
    console.log({
      name: p.name,
      productId: p.productId,
      stock: p.stock,
      reservedStock: p.reservedStock,
      availableStock: p.availableStock,
      inStock: p.inStock,
    });
  }

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
