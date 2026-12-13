import { Router } from 'express';
import { getWeather } from '../controllers/weatherController.js';
import { validate } from '../middleware/validate.js';
import { weatherQuerySchema } from '../validators/searchValidator.js';

const router = Router();

router.get('/', validate(weatherQuerySchema), getWeather);

export default router;
