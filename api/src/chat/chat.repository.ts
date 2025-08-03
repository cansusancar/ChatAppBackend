import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ChatRoom, ChatRoomType } from '../entities/chat-room.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class ChatRepository {
  constructor(
    @InjectRepository(ChatRoom)
    private readonly chatRoomRepository: Repository<ChatRoom>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findPrivateRoomsByParticipants(
    participantIds: string[],
  ): Promise<ChatRoom[]> {
    return this.chatRoomRepository.find({
      where: {
        type: ChatRoomType.PRIVATE,
        isActive: true,
        participants: { id: In(participantIds) },
      },
      relations: ['participants'],
    });
  }

  async findUserChatRooms(userId: string): Promise<ChatRoom[]> {
    const userRooms = await this.chatRoomRepository.find({
      where: {
        participants: { id: userId },
        isActive: true,
      },
      select: ['id'],
    });

    const roomIds = userRooms.map((room) => room.id);

    return this.chatRoomRepository.find({
      where: {
        id: In(roomIds),
      },
      relations: ['participants', 'createdBy', 'messages', 'messages.sender'],
      order: { updatedAt: 'DESC' },
    });
  }

  async findAllChatRooms(): Promise<ChatRoom[]> {
    return this.chatRoomRepository.find({
      where: {
        isActive: true,
      },
      relations: ['participants', 'createdBy', 'messages', 'messages.sender'],
      order: { updatedAt: 'DESC' },
    });
  }

  async findPublicChatRooms(): Promise<ChatRoom[]> {
    return this.chatRoomRepository.find({
      where: {
        type: ChatRoomType.GROUP,
        isActive: true,
      },
      relations: ['participants', 'createdBy', 'messages', 'messages.sender'],
      order: { updatedAt: 'DESC' },
    });
  }

  async findChatRoomById(
    roomId: string,
    userId: string,
  ): Promise<ChatRoom | null> {
    const chatRoom = await this.chatRoomRepository.findOne({
      where: {
        id: roomId,
        participants: { id: userId },
      },
      relations: [
        'participants',
        'createdBy',
        'messages',
        'messages.sender',
        'messages.readBy',
      ],
      order: { messages: { createdAt: 'ASC' } },
    });

    return chatRoom;
  }

  async findChatRoomByCreator(
    roomId: string,
    userId: string,
  ): Promise<ChatRoom | null> {
    return this.chatRoomRepository.findOne({
      where: {
        id: roomId,
        createdBy: { id: userId },
      },
      relations: ['createdBy', 'participants'],
    });
  }

  async findChatRoomByIdForAdmin(roomId: string): Promise<ChatRoom | null> {
    return this.chatRoomRepository.findOne({
      where: {
        id: roomId,
        isActive: true,
      },
      relations: ['createdBy', 'participants'],
    });
  }

  async findUsersByIds(userIds: string[]): Promise<User[]> {
    return this.userRepository.findByIds(userIds);
  }

  async findUserById(userId: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id: userId } });
  }

  async saveChatRoom(chatRoom: ChatRoom): Promise<ChatRoom> {
    return this.chatRoomRepository.save(chatRoom);
  }

  async updateChatRoom(
    roomId: string,
    updateData: Partial<ChatRoom>,
  ): Promise<void> {
    await this.chatRoomRepository.update(roomId, updateData);
  }

  async createChatRoom(chatRoomData: Partial<ChatRoom>): Promise<ChatRoom> {
    const chatRoom = this.chatRoomRepository.create(chatRoomData);
    return this.chatRoomRepository.save(chatRoom);
  }
}
