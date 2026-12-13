import { Router } from 'express';
import { getUploadStatus, presignUpload } from '../controllers/uploadController.js';
import { verifyJWT } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { presignUploadSchema } from '../validators/uploadValidator.js';

const router = Router();

router.get('/status', getUploadStatus);
router.post('/presign', verifyJWT, validate(presignUploadSchema), presignUpload);

export default router;
