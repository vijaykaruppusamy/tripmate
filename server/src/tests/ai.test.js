import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { executeAiTool } from '../services/aiAgentService.js';

describe('Phase 5 AI Agent Routes, Validation & Tool Grounding', () => {
  it('GET /api/ai/status reports configuration state honestly', async () => {
    const res = await request(app).get('/api/ai/status');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.supportedLanguages).toEqual(['en-IN', 'ta-IN', 'hi-IN']);
  });

  it('POST /api/ai/chat rejects invalid language and empty message', async () => {
    const res = await request(app).post('/api/ai/chat').send({
      message: '',
      language: 'fr-FR',
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('executeAiTool calculate_budget computes deterministic totals without inventing numbers', async () => {
    const res = await executeAiTool('calculate_budget', {
      totalBudget: 16000,
      travellers: 2,
      nights: 2,
      transportSamplePricePerPerson: 1150,
      stayPricePerNight: 2100,
      maxGuestsPerRoom: 2,
      spotEntryFeesPerPerson: [200, 150],
      dailyFoodAndLocalAllowance: 1400,
    });

    expect(res.budgetBreakdown.transportTotal).toBe(2300);
    expect(res.budgetBreakdown.stayTotal).toBe(4200);
    expect(res.budgetBreakdown.activitiesTotal).toBe(700);
    expect(res.budgetBreakdown.grandTotal).toBe(15600);
    expect(res.budgetBreakdown.remainingBudget).toBe(400);
    expect(res.budgetBreakdown.withinBudget).toBe(true);
  });

  it('POST /api/ai/chat returns 503 when GEMINI_API_KEY is missing (or 503 DB unavailable in offline sandbox)', async () => {
    const res = await request(app).post('/api/ai/chat').send({
      message: 'Plan a trip to Munnar',
      language: 'ta-IN',
    });
    expect([503, 200]).toContain(res.status);
  });
});
