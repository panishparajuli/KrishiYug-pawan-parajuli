import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module.js';
import { ProfilesModule } from './modules/profiles/profiles.module.js';
import { PoliciesModule } from './modules/policies/policies.module.js';
import { ClaimsModule } from './modules/claims/claims.module.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { AiModule } from './modules/ai/ai.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { QueueModule } from './queue/queue.module.js';

@Module({
  imports: [PrismaModule, QueueModule, AuthModule, ProfilesModule, PoliciesModule, ClaimsModule, AdminModule, AiModule],
})
export class AppModule {}
