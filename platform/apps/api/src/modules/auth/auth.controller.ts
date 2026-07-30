import { Controller, Get, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  me() {
    return this.authService.me();
  }

  @Post('login')
  login(@Body() body: Record<string, unknown>) {
    return this.authService.login(body);
  }
}
