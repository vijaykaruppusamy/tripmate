import { Router } from 'express';
import { connectDB, getDbStatus } from '../config/db.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/', async (_req, res) => {
  let dbStatus = getDbStatus();
  if (env.mongoUri && dbStatus !== 'connected') {
    try {
      await connectDB();
      dbStatus = getDbStatus();
    } catch {
      dbStatus = 'error';
    }
  }

  res.status(200).json({
    success: true,
    data: {
      service: 'tripmate-api',
      status: 'ok',
      environment: env.nodeEnv,
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
