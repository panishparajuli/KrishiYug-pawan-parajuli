import { Injectable, OnModuleDestroy } from '@nestjs/common';
import IORedis from 'ioredis';
import { Queue } from 'bullmq';

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

@Injectable()
export class QueueService implements OnModuleDestroy {
  private claimQueue = new Queue('claim-analysis', { connection });

  async enqueueClaimAnalysis(payload: any, opts = {}) {
    return this.claimQueue.add('claim-analysis-job', payload, opts);
  }

  async onModuleDestroy() {
    try {
      await this.claimQueue.close();
      await connection.quit();
    } catch (e) {
      // ignore
    }
  }
}
