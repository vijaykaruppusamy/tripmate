import { describe, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';

describe('Phase 1 API Foundation & Auth Guards', () => {
  it('GET /api/health returns 200 status and service info', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.service).toBe('tripmate-api');
    expect(res.body.data.status).toBe('ok');
  });

  it('POST /api/auth/register validates input before hitting DB', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.length).toBeGreaterThanOrEqual(3);
  });

  it('POST /api/auth/login validates required fields', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'invalid',
      password: '',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/auth/me rejects missing Bearer token when DB is configured or returns 503 if unconfigured', async () => {
    const res = await request(app).get('/api/auth/me');
    expect([401, 503]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/nonexistent-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('ROUTE_NOT_FOUND');
  });

  it('rejects malformed JWT in verifyJWT middleware', async () => {
    const fakeToken = jwt.sign({ sub: '123' }, 'wrong-secret');
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${fakeToken}`);
    expect([401, 503]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });
});
