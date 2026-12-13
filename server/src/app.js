import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import destinationRoutes from './routes/destinationRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import itineraryRoutes from './routes/itineraryRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';

const app = express();

// Trust Vercel / reverse-proxy headers for accurate client IP & rate limiting
app.set('trust proxy', 1);

app.use(helmet());

const allowedOrigins = env.clientUrl
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/itineraries', itineraryRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
