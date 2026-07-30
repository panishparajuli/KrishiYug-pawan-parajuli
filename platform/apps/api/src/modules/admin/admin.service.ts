import { Injectable } from '@nestjs/common';

@Injectable()
export class AdminService {
  dashboard() {
    return { ok: true, module: 'admin', metrics: {} };
  }
}
