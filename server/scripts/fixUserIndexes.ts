/**
 * One-off / manual repair: drops legacy phone_1 index and syncs User model indexes.
 * Run: npm run fix-user-indexes
 */
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import connectDB from '../lib/db';
import User from '../models/User';
import { ensureUserIndexes } from '../lib/ensureUserIndexes';

async function main() {
  const db = await connectDB();
  if (!db) {
    console.error('Could not connect to MongoDB. Check MONGO_URI in server/.env');
    process.exit(1);
  }

  await ensureUserIndexes();

  const indexes = await User.collection.indexes();
  console.log(
    'Current users indexes:',
    indexes.map((i) => ({
      name: i.name,
      key: i.key,
      unique: i.unique,
      sparse: i.sparse,
    })),
  );

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
