import User from '../models/User';

const LEGACY_INDEXES = ['phone_1'];

/**
 * Drops stale unique indexes from older User schemas and syncs indexes
 * defined on the current Mongoose model (sparse unique on optional fields).
 */
export async function ensureUserIndexes(): Promise<void> {
  const collection = User.collection;
  const existing = await collection.indexes();

  for (const index of existing) {
    const name = index.name;
    if (!name || name === '_id_') continue;

    if (LEGACY_INDEXES.includes(name)) {
      await collection.dropIndex(name);
      console.log(`[users] Dropped legacy index: ${name}`);
    }
  }

  await User.syncIndexes();

  try {
    await collection.updateMany(
      {
        phone: { $exists: true, $nin: [null, ''] },
        $or: [{ mobileNumber: { $exists: false } }, { mobileNumber: null }, { mobileNumber: '' }],
      },
      [{ $set: { mobileNumber: '$phone' } }],
    );
  } catch {
    // legacy field may not exist
  }

  console.log('[users] User indexes synchronized');
}
