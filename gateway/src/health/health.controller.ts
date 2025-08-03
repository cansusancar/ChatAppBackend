import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Check gateway health status' })
  @ApiResponse({ status: 200, description: 'Gateway is healthy' })
  @ApiResponse({ status: 503, description: 'Gateway is unhealthy' })
  async checkHealth(@Res() res: Response) {
    const healthStatus = await this.healthService.checkHealth();

    if (healthStatus.status === 'ok') {
      return res.status(HttpStatus.OK).json(healthStatus);
    } else {
      return res.status(HttpStatus.SERVICE_UNAVAILABLE).json(healthStatus);
    }
  }

  @Get('backend')
  @ApiOperation({ summary: 'Check backend API connectivity' })
  @ApiResponse({ status: 200, description: 'Backend is reachable' })
  @ApiResponse({ status: 503, description: 'Backend is unreachable' })
  async checkBackendHealth(@Res() res: Response) {
    const backendStatus = await this.healthService.checkBackendHealth();

    if (backendStatus.status === 'ok') {
      return res.status(HttpStatus.OK).json(backendStatus);
    } else {
      return res.status(HttpStatus.SERVICE_UNAVAILABLE).json(backendStatus);
    }
  }
}
