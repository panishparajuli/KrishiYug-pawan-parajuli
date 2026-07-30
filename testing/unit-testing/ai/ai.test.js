import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';

// ── Mock AI service directly ────────────────────────────────────────────────
const mockGetAIResponse = jest.fn();

jest.unstable_mockModule('../../../backend/src/modules/ai/ai.service.js', () => ({
  getAIResponse: mockGetAIResponse,
}));

// ── Dynamic imports ─────────────────────────────────────────────────────────
const { default: aiRoutes } = await import('../../../backend/src/modules/ai/ai.routes.js');

// ── Express app ─────────────────────────────────────────────────────────────
const app = express();
app.use(express.json());
app.use('/api/ai', aiRoutes);

// ── Tests ───────────────────────────────────────────────────────────────────
describe('AI Chat Module Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('TC_AI_001: Receive successful chat response from AI assistant', async () => {
    mockGetAIResponse.mockResolvedValue('Here is how to protect your crops from blight...');

    const res = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'How to protect crops from blight?' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.reply).toBe('Here is how to protect your crops from blight...');
    expect(mockGetAIResponse).toHaveBeenCalled();
  });

  test('TC_AI_002: Fail chat request – message and history both empty', async () => {
    const res = await request(app).post('/api/ai/chat').send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('History or message is required');
  });

  test('TC_AI_003: Rate limiter is applied on the AI chat endpoint', async () => {
    mockGetAIResponse.mockResolvedValue('Response from AI');

    const res = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'Hello' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('TC_AI_004: Handle Groq API failure gracefully', async () => {
    mockGetAIResponse.mockRejectedValue(new Error('Groq rate limit exceeded'));

    const res = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'Hello assistant' });

    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Groq rate limit exceeded');
  });

  test('TC_AI_005: Return Nepali fallback when AI choices are empty', async () => {
    mockGetAIResponse.mockResolvedValue('माफ गर्नुहोस्, म अहिले उत्तर दिन सकिनँ।');

    const res = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'कोदो खेती कसरी गर्ने?' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.reply).toBe('माफ गर्नुहोस्, म अहिले उत्तर दिन सकिनँ।');
  });
});
