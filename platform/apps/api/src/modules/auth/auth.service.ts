import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
  me() {
    return { ok: true, module: 'auth', action: 'me' };
  }

  login(payload: Record<string, unknown>) {
    return { ok: true, module: 'auth', action: 'login', payload };
  }
}
