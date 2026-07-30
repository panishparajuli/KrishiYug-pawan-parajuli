import { Worker } from 'bullmq';
import { connection } from '../queue.js';
import { GeminiClaimAnalysisService } from '../services/gemini.service.js';

const gemini = new GeminiClaimAnalysisService();

export async function createClaimAnalysisWorker() {
  const worker = new Worker(
    'claim-analysis',
    async (job) => {
      const analysis = await gemini.analyze(job.data);
      console.log('[claim-analysis] analyzed job', job.id, analysis);
      return analysis;
    },
    {
      connection,
      concurrency: Number(process.env.CLAIM_WORKER_CONCURRENCY || 2),
    },
  );

  worker.on('completed', (job) => {
    console.log(`[claim-analysis] completed job ${job.id}`);
  });

  worker.on('failed', (job, err) => {
    console.error(`[claim-analysis] failed job ${job?.id}`, err);
  });

  console.log('Claim analysis worker started');
  return worker;
}
