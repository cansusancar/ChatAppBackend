import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { Message } from '../entities/message.entity';
import { User } from '../entities/user.entity';
import { ChatRoom } from '../entities/chat-room.entity';
import { AuthGuard } from '../shared/middleware/auth.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Message, User, ChatRoom]),
    JwtModule.register({
      secret: 'your-secret-key',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [MessagesController],
  providers: [MessagesService, AuthGuard],
  exports: [MessagesService],
})
export class MessagesModule {}
