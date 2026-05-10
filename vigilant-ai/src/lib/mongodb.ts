import mongoose from "mongoose";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as unknown as { mongooseCache?: MongooseCache };

let cache = globalForMongoose.mongooseCache ?? { conn: null, promise: null };

export async function connectMongo(): Promise<typeof mongoose | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;

  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri);
  }

  try {
    cache.conn = await cache.promise;
  } catch {
    cache.promise = null;
    cache.conn = null;
    throw new Error("MongoDB connection failed.");
  }

  globalForMongoose.mongooseCache = cache;
  return cache.conn;
}
