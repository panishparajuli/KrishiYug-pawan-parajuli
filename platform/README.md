# KRISHIYUG Platform Scaffold

This folder contains the stepwise production architecture scaffold for KRISHIYUG.

## Steps Completed
1. Prisma schema for production entities and relations.
2. NestJS API scaffold with core modules.
3. BullMQ claim analysis worker with Gemini integration stub.
4. Terraform skeleton for baseline AWS infrastructure.

## Layout
- `prisma/` - Prisma schema and package scripts
- `apps/api/` - NestJS API scaffold
- `apps/worker/` - Background worker scaffold
- `infra/terraform/` - AWS infrastructure skeleton

## Next Implementation Targets
- Wire Prisma Client into the API modules.
- Add JWT auth, refresh tokens, and RBAC guards.
- Connect claim submissions to the BullMQ worker.
- Expand Terraform to include EKS/ECS, RDS, Redis, S3, CloudFront, and Secrets Manager.

## Environment
Set `DATABASE_URL`, `REDIS_URL`, and `GEMINI_API_KEY` before running the worker or API.
