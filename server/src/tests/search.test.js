import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('Phase 2 Search, Destinations & Weather Validation', () => {
  it('GET /api/weather rejects missing coordinates and destination', async () => {
    const res = await request(app).get('/api/weather');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/search rejects invalid transport mode', async () => {
    const res = await request(app).get('/api/search?mode=rocket');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/destinations rejects invalid sort option', async () => {
    const res = await request(app).get('/api/destinations?sort=invalid_sort');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
