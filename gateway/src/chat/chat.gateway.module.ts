import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { ChatGatewayController } from './chat.gateway.controller';
import { ChatGatewayService } from './chat.gateway.service';
import { AuthGuard } from '../shared/middleware/auth.guard';
import { jwtConfig } from '../config/jwt.config';

@Module({
  imports: [HttpModule, JwtModule.register(jwtConfig)],
  controllers: [ChatGatewayController],
  providers: [ChatGatewayService, AuthGuard],
})
export class ChatGatewayModule {}
