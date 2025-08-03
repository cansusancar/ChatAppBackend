import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { UsersGatewayController } from './users.gateway.controller';
import { UsersGatewayService } from './users.gateway.service';
import { AuthGuard } from '../shared/middleware/auth.guard';
import { jwtConfig } from '../config/jwt.config';

@Module({
  imports: [HttpModule, JwtModule.register(jwtConfig)],
  controllers: [UsersGatewayController],
  providers: [UsersGatewayService, AuthGuard],
})
export class UsersGatewayModule {}
