/**
 * One-time / manual seed: npm run seed:products (from server/)
 */
import dotenv from 'dotenv';
import path from 'path';
import connectDB from '../lib/db';
import Product from '../models/Product';
import { seedProductsIfEmpty } from '../services/productSeedService';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function main() {
  const db = await connectDB();
  if (!db) {
    console.error('Database unavailable. Set MONGO_URI in server/.env');
    process.exit(1);
  }

  const before = await Product.countDocuments();
  if (before > 0 && process.argv.includes('--force')) {
    await Product.deleteMany({});
    console.log(`Cleared ${before} existing products (--force)`);
  } else if (before > 0) {
    console.log(`Database already has ${before} products. Use --force to replace.`);
    process.exit(0);
  }

  const count = await seedProductsIfEmpty();
  console.log(`Done. Products in database: ${count}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
