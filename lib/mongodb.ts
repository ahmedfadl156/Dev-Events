// Centralized, type-safe MongoDB connection for Next.js (App Router)
// - Uses Mongoose for schema modeling
// - Caches the connection across hot reloads to avoid creating multiple connections in dev
// - Provides clear typing and avoids using `any`

import mongoose, { type ConnectOptions, type Mongoose } from 'mongoose';

// Read the Mongo connection string from environment variables.
// This is required for both local development and production.
const { MONGODB_URI, NODE_ENV } = process.env as {
  MONGODB_URI?: string;
  NODE_ENV?: 'development' | 'production' | 'test';
};

if (!MONGODB_URI) {
  // Throw early to fail-fast during boot if configuration is missing.
  throw new Error('Missing MONGODB_URI in environment variables');
}

// Shape of the cached connection we store on the Node global object.
interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

// Augment the globalThis typing so TypeScript knows about our cache slot.
declare global {
  // eslint-disable-next-line no-var
  var __mongooseCache: MongooseCache | undefined;
}

// Initialize or re-use the cache. In production, the process is not reloaded
// between requests, so a single connection is fine. In development, Next.js
// performs module reloading; caching prevents multiple parallel connections.
const cached: MongooseCache = globalThis.__mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalThis.__mongooseCache) {
  globalThis.__mongooseCache = cached;
}

// Optional: tune Mongoose behavior. strictQuery helps with unknown fields,
// and debug can be toggled in non-production to aid troubleshooting.
mongoose.set('strictQuery', true);
if (NODE_ENV !== 'production') {
  mongoose.set('debug', false); // flip to `true` if you want verbose query logs in dev
}

// Create (or re-use) a single shared Mongoose connection.
// Returns a Promise that resolves to the Mongoose instance when connected.
export async function connectToDatabase(): Promise<Mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const options: ConnectOptions = {
      // Disable Mongoose internal buffering so operations fail fast if not connected
      bufferCommands: false,
      // You can specify dbName here if your URI doesn't include one.
      // dbName: 'eventra',
    };

    cached.promise = mongoose.connect(MONGODB_URI, options);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    // Reset the cached promise on error so future calls can retry
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

export default connectToDatabase;
