import mongoose from 'mongoose';

function getMongoUri(): string | undefined {
  return process.env.MONGO_URI || process.env.MONGODB_URI;
}

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose | null> | null;
};

const globalCache = global as typeof global & { __mongooseCache?: MongooseCache };

if (!globalCache.__mongooseCache) {
  globalCache.__mongooseCache = { conn: null, promise: null };
}

const cached = globalCache.__mongooseCache;

async function connectDB() {
  const MONGO_URI = getMongoUri();

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (cached.conn && mongoose.connection.readyState !== 1) {
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    };

    if (!MONGO_URI) {
      console.error('❌ MONGO_URI / MONGODB_URI is missing. Add it to server/.env');
      return null;
    }

    cached.promise = mongoose
      .connect(MONGO_URI, opts)
      .then(async (mongooseInstance) => {
        console.log('✅ Successfully connected to MongoDB');
        try {
          const { ensureUserIndexes } = await import('./ensureUserIndexes');
          await ensureUserIndexes();
        } catch (indexErr) {
          console.error('❌ User index migration failed:', indexErr);
        }
        return mongooseInstance;
      })
      .catch((err) => {
        console.error('❌ MongoDB Connection Error:', {
          message: err.message,
          code: err.code,
          name: err.name,
        });
        cached.promise = null;
        return null;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch {
    cached.promise = null;
    cached.conn = null;
    return null;
  }

  return cached.conn;
}

export default connectDB;
