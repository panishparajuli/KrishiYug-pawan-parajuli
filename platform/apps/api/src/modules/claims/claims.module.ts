import { Module } from '@nestjs/common';
import { ClaimsController } from './claims.controller.js';
import { ClaimsService } from './claims.service.js';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { QueueModule } from '../../queue/queue.module.js';

@Module({
  imports: [PrismaModule, QueueModule],
  controllers: [ClaimsController],
  providers: [ClaimsService],
})
export class ClaimsModule {}
