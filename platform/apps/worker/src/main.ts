import { createClaimAnalysisWorker } from './workers/claim-analysis.worker.js';

async function main() {
  const worker = await createClaimAnalysisWorker();

  process.on('SIGTERM', async () => {
    await worker.close();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    await worker.close();
    process.exit(0);
  });
}

main().catch((error) => {
  console.error('Worker bootstrap failed:', error);
  process.exit(1);
});
