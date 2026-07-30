import { Injectable } from '@nestjs/common';

@Injectable()
export class PoliciesService {
  list() {
    return { ok: true, module: 'policies', items: [] };
  }
}
