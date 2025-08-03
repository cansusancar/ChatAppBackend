import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ChatRepository } from './chat.repository';
import { ChatRoom, User, Message } from '../entities';
import { UsersModule } from '../users/users.module';
import { MessagesModule } from '../messages/messages.module';
import { MessagesService } from '../messages/messages.service';
import { AuthGuard } from '../shared/middleware/auth.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatRoom, User, Message]),
    JwtModule.register({
      secret: 'your-secret-key',
      signOptions: { expiresIn: '24h' },
    }),
    UsersModule,
    MessagesModule,
  ],
  controllers: [ChatController],
  providers: [ChatService, ChatRepository, MessagesService, AuthGuard],
  exports: [ChatService],
})
export class ChatModule {}
