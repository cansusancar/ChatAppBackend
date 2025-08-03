import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { MessagesGatewayController } from './messages.gateway.controller';
import { MessagesGatewayService } from './messages.gateway.service';
import { AuthGuard } from '../shared/middleware/auth.guard';
import { TokenValidator } from '../shared/utils/token-validator.util';
import { jwtConfig } from '../config/jwt.config';

@Module({
  imports: [HttpModule, JwtModule.register(jwtConfig)],
  controllers: [MessagesGatewayController],
  providers: [MessagesGatewayService, AuthGuard, TokenValidator],
})
export class MessagesGatewayModule {}
