import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message, MessageType } from '../entities/message.entity';
import { User } from '../entities/user.entity';
import { ChatRoom, ChatRoomType } from '../entities/chat-room.entity';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(ChatRoom)
    private readonly chatRoomRepository: Repository<ChatRoom>,
  ) {}

  async createMessage(createMessageDto: CreateMessageDto, userId: string) {
    try {
      const sender = await this.userRepository.findOne({
        where: { id: userId },
      });
      if (!sender) {
        throw new Error('User not found');
      }

      const chatRoom = await this.chatRoomRepository.findOne({
        where: { id: createMessageDto.chatRoomId },
        relations: ['participants'],
      });
      if (!chatRoom) {
        throw new Error('Chat room not found');
      }

      const isParticipant = chatRoom.participants.some(
        (participant) => participant.id === userId,
      );
      if (!isParticipant) {
        throw new Error('You are not a participant in this chat room');
      }

      const { chatRoomId, ...messageData } = createMessageDto;
      const newMessage = this.messageRepository.create({
        ...messageData,
        sender,
        chatRoom,
      });

      const savedMessage = await this.messageRepository.save(newMessage);

      const messageWithRelations = await this.messageRepository.findOne({
        where: { id: savedMessage.id },
        relations: ['sender', 'chatRoom'],
      });

      return {
        success: true,
        message: 'Message sent successfully',
        result: messageWithRelations,
      };
    } catch (error) {
      throw error;
    }
  }

  async getRoomMessages(roomId: string, userId: string, page = 1, limit = 50) {
    try {
      const chatRoom = await this.chatRoomRepository.findOne({
        where: { id: roomId },
        relations: ['participants'],
      });
      if (!chatRoom) {
        throw new Error('Chat room not found');
      }

      const isParticipant = chatRoom.participants.some(
        (participant) => participant.id === userId,
      );
      if (!isParticipant) {
        throw new Error('You are not a participant in this chat room');
      }

      const skip = (page - 1) * limit;

      const messages = await this.messageRepository.find({
        where: { chatRoom: { id: roomId }, isDeleted: false },
        relations: ['sender', 'readBy'],
        order: { createdAt: 'DESC' },
        skip,
        take: limit,
      });

      const total = await this.messageRepository.count({
        where: { chatRoom: { id: roomId }, isDeleted: false },
      });

      return {
        success: true,
        message: 'Messages fetched successfully',
        result: {
          messages: messages.reverse(),
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
          },
        },
      };
    } catch (error) {
      throw error;
    }
  }

  async updateMessage(
    messageId: string,
    updateMessageDto: UpdateMessageDto,
    userId: string,
  ) {
    try {
      const message = await this.messageRepository.findOne({
        where: { id: messageId },
        relations: ['sender'],
      });
      if (!message) {
        throw new Error('Message not found');
      }

      if (message.sender.id !== userId) {
        throw new Error('You can only edit your own messages');
      }

      await this.messageRepository.update(messageId, {
        ...updateMessageDto,
        isEdited: true,
      });

      return {
        success: true,
        message: 'Message updated successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  async deleteMessage(messageId: string, userId: string) {
    try {
      const message = await this.messageRepository.findOne({
        where: { id: messageId },
        relations: ['sender'],
      });
      if (!message) {
        throw new Error('Message not found');
      }

      if (message.sender.id !== userId) {
        throw new Error('You can only delete your own messages');
      }

      await this.messageRepository.update(messageId, {
        isDeleted: true,
        deletedAt: new Date(),
      });

      return {
        success: true,
        message: 'Message deleted successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  async markAsRead(messageId: string, userId: string) {
    try {
      const message = await this.messageRepository.findOne({
        where: { id: messageId },
        relations: ['readBy', 'chatRoom', 'chatRoom.participants'],
      });

      if (!message) {
        throw new Error('Message not found');
      }

      if (message.isDeleted) {
        throw new Error('Message not found');
      }

      const user = await this.userRepository.findOne({
        where: { id: userId },
      });
      if (!user) {
        throw new Error('User not found');
      }

      const isParticipant = message.chatRoom.participants.some(
        (participant) => participant.id === userId,
      );

      if (!isParticipant) {
        throw new Error('You are not a participant in this chat room');
      }

      const alreadyRead = message.readBy.some((reader) => reader.id === userId);

      if (!alreadyRead) {
        message.readBy.push(user);
        await this.messageRepository.save(message);
      }

      return {
        success: true,
        message: 'Message marked as read',
      };
    } catch (error) {
      throw error;
    }
  }

  async getUnreadCount(roomId: string, userId: string) {
    try {
      const messages = await this.messageRepository.find({
        where: {
          chatRoom: { id: roomId },
          isDeleted: false,
        },
        relations: ['readBy', 'sender'],
      });

      const otherUserMessages = messages.filter(
        (message) => message.sender.id !== userId,
      );

      const unreadCount = otherUserMessages.filter(
        (message) => !message.readBy.some((reader) => reader.id === userId),
      ).length;

      return {
        success: true,
        message: 'Unread count fetched successfully',
        result: { count: unreadCount },
      };
    } catch (error) {
      throw error;
    }
  }
}
