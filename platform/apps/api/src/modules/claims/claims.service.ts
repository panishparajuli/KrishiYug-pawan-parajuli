import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { QueueService } from '../../queue/queue.service.js';

@Injectable()
export class ClaimsService {
  constructor(private prisma: PrismaService, private queueService: QueueService) {}

  list() {
    return { ok: true, module: 'claims', items: [] };
  }

  async create(data: any) {
    const { evidenceUrls = [], ...claimInput } = data;

    const claim = await this.prisma.claim.create({
      data: {
        ...claimInput,
        status: 'SUBMITTED',
        submittedAt: new Date(),
      },
    });

    if (evidenceUrls && evidenceUrls.length) {
      const ev = evidenceUrls.map((url: string) => ({ claimId: claim.id, url, type: 'IMAGE' }));
      await this.prisma.claimEvidence.createMany({ data: ev });
    }

    // Enqueue background analysis job
    await this.queueService.enqueueClaimAnalysis({ claimId: claim.id });

    return claim;
  }
}
