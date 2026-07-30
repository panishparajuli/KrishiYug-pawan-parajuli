import { Controller, Get, Post, Body } from '@nestjs/common';
import { ClaimsService } from './claims.service.js';

@Controller('claims')
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  @Get()
  list() {
    return this.claimsService.list();
  }

  @Post()
  async create(@Body() body: any) {
    return this.claimsService.create(body);
  }
}
