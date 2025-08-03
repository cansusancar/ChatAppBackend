import { Controller, Get, Request } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('/health')
  getHealth(): any {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'Chat App Backend'
    };
  }

  @Get('/test-auth')
  testAuth(@Request() req): any {
    return {
      headers: req.headers,
      authorization: req.headers.authorization,
      message: 'Auth test endpoint'
    };
  }
}
