import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Gateway Health')
@Controller()
export class AppController {
  @Get('health')
  getHealth() {
    return {
      status: 'ok',
      service: 'Chat API Gateway',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    };
  }
}
