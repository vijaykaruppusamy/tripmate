import jwt from 'jsonwebtoken';
import { connectDB } from '../config/db.js';
import { env, getJwtSecret } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Ensures MongoDB Atlas URI is configured and connection is active.
 */
export const requireDb = asyncHandler(async (_req, _res, next) => {
  if (!env.mongoUri) {
    throw new AppError(
      'Database is not configured yet. Please set MONGODB_URI in server/.env.',
      503,
      'DB_NOT_CONFIGURED'
    );
  }
  try {
    await connectDB();
  } catch (error) {
    throw new AppError(
      `Database connection unavailable: ${error.message}`,
      503,
      'DB_UNAVAILABLE'
    );
  }
  next();
});

/**
 * Verifies Bearer JWT token and loads the authenticated user onto req.user.
 */
export const verifyJWT = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError('Authentication token missing', 401, 'AUTH_TOKEN_MISSING');
  }

  const secret = getJwtSecret();
  const payload = jwt.verify(token, secret);

  await connectDB();
  const user = await User.findById(payload.sub);
  if (!user) {
    throw new AppError('User account no longer exists', 401, 'USER_NOT_FOUND');
  }

  req.user = user;
  next();
});

/**
 * Restricts route access to specified user roles.
 */
export function requireRole(...roles) {
  return function roleGuard(req, _res, next) {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'AUTH_REQUIRED'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions for this action', 403, 'FORBIDDEN'));
    }
    return next();
  };
}
