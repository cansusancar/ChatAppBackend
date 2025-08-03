import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { AuthGatewayController } from './auth.gateway.controller';
import { AuthGatewayService } from './auth.gateway.service';

@Module({
  imports: [HttpModule],
  controllers: [AuthGatewayController],
  providers: [AuthGatewayService],
})
export class AuthGatewayModule {}
