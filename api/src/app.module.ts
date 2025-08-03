import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import config from 'config';
import { AllExceptionFilter } from './httpExceptionFilter';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ChatModule } from './chat/chat.module';
import { MessagesModule } from './messages/messages.module';
import { User } from './entities/user.entity';
import { ChatRoom } from './entities/chat-room.entity';
import { Message } from './entities/message.entity';
import { AuthGuard } from './shared/middleware/auth.guard';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: config.get('database.type') as 'postgres',
      host: config.get('database.host') as string,
      port: config.get('database.port') as number,
      username: config.get('database.username') as string,
      password: config.get('database.password') as string,
      database: config.get('database.database') as string,
      entities: [User, ChatRoom, Message],
      synchronize: config.get('database.synchronize') as boolean,
      logging: config.get('database.logging') as boolean,
    }),
    JwtModule.register({
      secret: 'your-secret-key',
      signOptions: { expiresIn: '24h' },
    }),
    AuthModule,
    UsersModule,
    ChatModule,
    MessagesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    AuthGuard,
    {
      provide: 'APP_FILTER',
      useClass: AllExceptionFilter,
    },
  ],
})
export class AppModule {}
