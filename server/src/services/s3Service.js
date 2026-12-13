import crypto from 'node:crypto';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB direct-to-S3 limit

export function isS3Configured() {
  return Boolean(
    env.awsRegion &&
      env.awsS3Bucket &&
      env.awsAccessKeyId &&
      env.awsSecretAccessKey
  );
}

export async function createPresignedUploadUrl({
  userId,
  folder = 'trips',
  contentType,
  fileSizeBytes,
}) {
  if (!isS3Configured()) {
    throw new AppError(
      'AWS S3 credentials (AWS_S3_BUCKET, AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY) are not configured in server/.env.',
      503,
      'S3_NOT_CONFIGURED'
    );
  }

  const ext = ALLOWED_IMAGE_TYPES[contentType];
  if (!ext) {
    throw new AppError(
      'Unsupported image format. Allowed types: JPEG, PNG, WebP.',
      400,
      'INVALID_FILE_TYPE'
    );
  }

  if (fileSizeBytes > MAX_UPLOAD_BYTES) {
    throw new AppError('File exceeds maximum allowed size of 5 MB.', 400, 'FILE_TOO_LARGE');
  }

  const safeFolder = ['avatars', 'trips', 'reviews'].includes(folder) ? folder : 'trips';
  const key = `${safeFolder}/${userId}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  const client = new S3Client({
    region: env.awsRegion,
    credentials: {
      accessKeyId: env.awsAccessKeyId,
      secretAccessKey: env.awsSecretAccessKey,
    },
  });

  const command = new PutObjectCommand({
    Bucket: env.awsS3Bucket,
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });
  const fileUrl = `https://${env.awsS3Bucket}.s3.${env.awsRegion}.amazonaws.com/${key}`;

  return {
    uploadUrl,
    key,
    fileUrl,
    expiresIn: 300,
  };
}
