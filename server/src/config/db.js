import mongoose from 'mongoose';
import { env } from './env.js';

// Cache connection across Vercel Fluid Compute / serverless invocations
const cacheKey = '__tripmateMongooseCache';
if (!globalThis[cacheKey]) {
  globalThis[cacheKey] = { conn: null, promise: null };
}

const cached = globalThis[cacheKey];

export function getDbStatus() {
  if (!env.mongoUri) return 'not_configured';
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}

export async function connectDB() {
  if (!env.mongoUri) {
    return null;
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(env.mongoUri, {
        serverSelectionTimeoutMS: 5000,
        bufferCommands: false,
      })
      .then((mongooseInstance) => mongooseInstance)
      .catch((error) => {
        cached.promise = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
