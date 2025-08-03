import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);
  private readonly backendUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.backendUrl = this.configService.get<string>(
      'BACKEND_URL',
      'http://localhost:3100',
    );
  }

  async checkHealth() {
    const startTime = Date.now();

    try {
      const memoryUsage = process.memoryUsage();
      const uptime = process.uptime();

      const healthStatus = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: `${Math.floor(uptime)}s`,
        memory: {
          rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`,
          heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
          heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
        },
        responseTime: `${Date.now() - startTime}ms`,
        environment: process.env.NODE_ENV || 'development',
        version: process.env.npm_package_version || '1.0.0',
      };

      this.logger.log('Health check completed successfully');
      return healthStatus;
    } catch (error) {
      this.logger.error('Health check failed', error);
      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        error: error.message,
        responseTime: `${Date.now() - startTime}ms`,
      };
    }
  }

  async checkBackendHealth() {
    const startTime = Date.now();

    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.backendUrl}/api/v1/health`, {
          timeout: 5000,
        }),
      );

      const backendStatus = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        backend: {
          url: this.backendUrl,
          status: response.status,
          statusText: response.statusText,
        },
        responseTime: `${Date.now() - startTime}ms`,
      };

      this.logger.log('Backend health check completed successfully');
      return backendStatus;
    } catch (error) {
      this.logger.error('Backend health check failed', {
        error: error.message,
        backendUrl: this.backendUrl,
        responseTime: `${Date.now() - startTime}ms`,
      });

      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        backend: {
          url: this.backendUrl,
          error: error.message,
          code: error.code || 'UNKNOWN',
        },
        responseTime: `${Date.now() - startTime}ms`,
      };
    }
  }
}
