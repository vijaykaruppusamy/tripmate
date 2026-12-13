import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env cleanly whether started from repo root or server/
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI?.trim() || '',
  jwtSecret: process.env.JWT_SECRET?.trim() || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  isVercel: Boolean(process.env.VERCEL),
};

export function getJwtSecret() {
  if (!env.jwtSecret) {
    const err = new Error('JWT_SECRET is not configured in server/.env');
    err.statusCode = 503;
    err.code = 'JWT_NOT_CONFIGURED';
    throw err;
  }
  return env.jwtSecret;
}
