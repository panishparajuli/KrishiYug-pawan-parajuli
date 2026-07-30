import { Controller, Get } from '@nestjs/common';
import { PoliciesService } from './policies.service.js';

@Controller('policies')
export class PoliciesController {
  constructor(private readonly policiesService: PoliciesService) {}

  @Get()
  list() {
    return this.policiesService.list();
  }
}
