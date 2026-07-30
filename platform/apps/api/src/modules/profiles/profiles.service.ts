import { Injectable } from '@nestjs/common';

@Injectable()
export class ProfilesService {
  sample() {
    return { ok: true, module: 'profiles' };
  }
}
