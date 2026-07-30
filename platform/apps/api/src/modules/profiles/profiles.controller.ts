import { Controller, Get } from '@nestjs/common';
import { ProfilesService } from './profiles.service.js';

@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get('sample')
  sample() {
    return this.profilesService.sample();
  }
}
