import { Router } from 'express';
import { chatWithAi, getAiStatus } from '../controllers/aiController.js';
import { requireDb } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { aiChatSchema } from '../validators/aiValidator.js';

const router = Router();

router.get('/status', getAiStatus);
router.post('/chat', aiRateLimiter, validate(aiChatSchema), requireDb, chatWithAi);

export default router;
