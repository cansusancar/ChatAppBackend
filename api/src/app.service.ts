import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Test ::  The Heart Coder (ChatApp)';
  }
}
