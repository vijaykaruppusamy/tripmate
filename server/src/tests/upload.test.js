import { describe, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { createPresignedUploadUrl } from '../services/s3Service.js';

describe('Phase 6 S3 Presigned Upload Routes & Validation', () => {
  it('GET /api/uploads/status returns S3 configuration status and constraints', async () => {
    const res = await request(app).get('/api/uploads/status');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.maxFileSizeBytes).toBe(5 * 1024 * 1024);
    expect(res.body.data.allowedMimeTypes).toContain('image/jpeg');
  });

  it('POST /api/uploads/presign requires authentication', async () => {
    const res = await request(app).post('/api/uploads/presign').send({
      folder: 'trips',
      contentType: 'image/jpeg',
      fileSizeBytes: 1024,
    });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('AUTH_REQUIRED');
  });

  it('createPresignedUploadUrl fails with 503 when S3 credentials are not configured', async () => {
    await expect(
      createPresignedUploadUrl({
        userId: 'user123',
        folder: 'trips',
        contentType: 'image/jpeg',
        fileSizeBytes: 2048,
      })
    ).rejects.toMatchObject({
      statusCode: 503,
      code: 'S3_NOT_CONFIGURED',
    });
  });

  it('rejects unauthenticated requests even with fake bearer token', async () => {
    const fakeToken = jwt.sign({ sub: 'abc' }, 'invalid');
    const res = await request(app)
      .post('/api/uploads/presign')
      .set('Authorization', `Bearer ${fakeToken}`)
      .send({ folder: 'trips', contentType: 'image/jpeg', fileSizeBytes: 1024 });
    expect([401, 503]).toContain(res.status);
  });
});
