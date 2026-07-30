import { GoogleGenerativeAI } from '@google/generative-ai';

const MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

export type ClaimAnalysisInput = {
  claimId: string;
  description: string;
  incidentType?: string;
  location?: Record<string, unknown>;
  evidence?: Array<{ url: string; type: string; metadata?: Record<string, unknown> }>;
};

export class GeminiClaimAnalysisService {
  private client: GoogleGenerativeAI | null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    this.client = apiKey ? new GoogleGenerativeAI(apiKey) : null;
  }

  async analyze(input: ClaimAnalysisInput) {
    const prompt = `You are KrishiYug's agricultural claim analysis assistant for Nepal.\n\nReturn STRICT JSON only with keys: summary, riskScore, fraudFlags, requiredEvidence, recommendedAction, confidence, notes.\n\nClaim ID: ${input.claimId}\nIncident type: ${input.incidentType || 'unknown'}\nDescription: ${input.description}\nLocation: ${JSON.stringify(input.location || {})}\nEvidence: ${JSON.stringify(input.evidence || [])}\n`;

    if (!this.client) {
      return {
        summary: 'Gemini is not configured. Using deterministic placeholder analysis.',
        riskScore: 25,
        fraudFlags: [],
        requiredEvidence: ['photo', 'incident date'],
        recommendedAction: 'REQUEST_MORE_EVIDENCE',
        confidence: 0.2,
        notes: ['Set GEMINI_API_KEY to enable live AI analysis.'],
      };
    }

    const model = this.client.getGenerativeModel({ model: MODEL });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    try {
      return JSON.parse(text);
    } catch {
      return {
        summary: text,
        riskScore: 50,
        fraudFlags: ['Model output was not valid JSON'],
        requiredEvidence: [],
        recommendedAction: 'REVIEW',
        confidence: 0.5,
        notes: [],
      };
    }
  }
}
