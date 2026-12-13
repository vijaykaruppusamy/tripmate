import {
  ALLOWED_IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  createPresignedUploadUrl,
  isS3Configured,
} from '../services/s3Service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getUploadStatus = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      configured: isS3Configured(),
      maxFileSizeBytes: MAX_UPLOAD_BYTES,
      allowedMimeTypes: Object.keys(ALLOWED_IMAGE_TYPES),
    },
  });
});

export const presignUpload = asyncHandler(async (req, res) => {
  const { folder, contentType, fileSizeBytes } = req.body;
  const result = await createPresignedUploadUrl({
    userId: String(req.user._id),
    folder,
    contentType,
    fileSizeBytes,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});
