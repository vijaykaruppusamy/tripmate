import { Router } from 'express';
import { getMe, login, register } from '../controllers/authController.js';
import { requireDb, requireRole, verifyJWT } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../validators/authValidator.js';

const router = Router();

router.post('/register', validate(registerSchema), requireDb, register);
router.post('/login', validate(loginSchema), requireDb, login);
router.get('/me', requireDb, verifyJWT, getMe);
router.get('/admin-check', requireDb, verifyJWT, requireRole('admin'), (_req, res) => {
  res.status(200).json({ success: true, data: { role: 'admin', authorized: true } });
});

export default router;
