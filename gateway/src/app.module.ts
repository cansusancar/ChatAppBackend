import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { ChatGatewayModule } from './chat/chat.gateway.module';
import { MessagesGatewayModule } from './messages/messages.gateway.module';
import { AuthGatewayModule } from './auth/auth.gateway.module';
import { UsersGatewayModule } from './users/users.gateway.module';
import { HealthModule } from './health/health.module';
import { ErrorLoggingInterceptor } from './interceptors/error-logging.interceptor';
import { AuthErrorInterceptor } from './interceptors/auth-error.interceptor';
import { jwtConfig } from './config/jwt.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    HttpModule,
    JwtModule.register(jwtConfig),
    AuthGatewayModule,
    UsersGatewayModule,
    ChatGatewayModule,
    MessagesGatewayModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ErrorLoggingInterceptor,
    },
  ],
})
export class AppModule {}
