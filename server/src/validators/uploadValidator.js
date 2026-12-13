import { z } from 'zod';
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from '../services/s3Service.js';

export const presignUploadSchema = {
  body: z.object({
    folder: z.enum(['avatars', 'trips', 'reviews']).optional().default('trips'),
    contentType: z.enum(Object.keys(ALLOWED_IMAGE_TYPES), {
      errorMap: () => ({ message: 'Allowed image formats: image/jpeg, image/png, image/webp' }),
    }),
    fileSizeBytes: z.coerce
      .number()
      .int()
      .min(1, 'File cannot be empty')
      .max(MAX_UPLOAD_BYTES, 'File size cannot exceed 5 MB'),
  }),
};

export const addTripPhotoSchema = {
  body: z.object({
    url: z.string().trim().url('Valid S3 photo URL is required'),
    s3Key: z.string().trim().min(1).max(300),
    caption: z.string().trim().max(160).optional().default(''),
  }),
};
