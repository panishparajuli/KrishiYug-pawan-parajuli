import { Injectable } from '@nestjs/common';

@Injectable()
export class AiService {
  chat(body: Record<string, unknown>) {
    return { ok: true, module: 'ai', body };
  }
}
