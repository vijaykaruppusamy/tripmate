import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

async function startServer() {
  if (env.mongoUri) {
    try {
      await connectDB();
      console.log('Connected to MongoDB Atlas');
    } catch (error) {
      console.warn('MongoDB Atlas connection failed on startup:', error.message);
    }
  } else {
    console.warn('MONGODB_URI is not set in server/.env — database routes will return 503 until configured.');
  }

  app.listen(env.port, () => {
    console.log(`TripMate API listening on http://localhost:${env.port}`);
  });
}

if (!env.isVercel) {
  startServer();
}

export default app;
