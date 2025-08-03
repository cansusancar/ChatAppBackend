import { Injectable } from '@nestjs/common';
import { ChatRoom, ChatRoomType } from '../entities/chat-room.entity';
import { User, UserType } from '../entities/user.entity';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';
import { UpdateChatRoomDto } from './dto/update-chat-room.dto';
import { ChatRepository } from './chat.repository';

@Injectable()
export class ChatService {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Creates general chat rooms (GROUP, PUBLIC) or custom private rooms
   * Business Rule: Multiple rooms can exist with same participants (except handled by createPrivateRoom)
   */
  async createChatRoom(createChatRoomDto: CreateChatRoomDto, userId: string) {
    try {
      const creator = await this.chatRepository.findUserById(userId);
      if (!creator) {
        throw new Error('User not found');
      }

      let participants = [];
      if (createChatRoomDto.participantIds?.length > 0) {
        participants = await this.chatRepository.findUsersByIds(
          createChatRoomDto.participantIds,
        );
      }

      const newChatRoom = await this.chatRepository.createChatRoom({
        ...createChatRoomDto,
        createdBy: creator,
        participants: [creator, ...participants],
      });

      return {
        success: true,
        message: 'Chat room created successfully',
        result: newChatRoom,
      };
    } catch (error) {
      throw error;
    }
  }

  async getUserChatRooms(userId: string) {
    try {
      const user = await this.chatRepository.findUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      let chatRooms;

      if (user.type === UserType.ADMIN) {
        chatRooms = await this.chatRepository.findAllChatRooms();
      } else {
        chatRooms = await this.chatRepository.findUserChatRooms(userId);
      }

      return {
        success: true,
        message: 'Chat rooms fetched successfully',
        result: chatRooms,
      };
    } catch (error) {
      throw error;
    }
  }

  async getPublicChatRooms() {
    try {
      const chatRooms = await this.chatRepository.findPublicChatRooms();

      return {
        success: true,
        message: 'Public chat rooms fetched successfully',
        result: chatRooms,
      };
    } catch (error) {
      throw error;
    }
  }

  async getChatRoomById(roomId: string, userId: string) {
    try {
      const chatRoom = await this.chatRepository.findChatRoomById(
        roomId,
        userId,
      );
      if (!chatRoom) {
        throw new Error('Chat room not found or access denied');
      }

      return {
        success: true,
        message: 'Chat room fetched successfully',
        result: chatRoom,
      };
    } catch (error) {
      throw error;
    }
  }

  async updateChatRoom(
    roomId: string,
    updateChatRoomDto: UpdateChatRoomDto,
    userId: string,
  ) {
    try {
      const user = await this.chatRepository.findUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      let chatRoom;

      if (user.type === UserType.ADMIN) {
        chatRoom = await this.chatRepository.findChatRoomByIdForAdmin(roomId);
      } else {
        chatRoom = await this.chatRepository.findChatRoomByCreator(
          roomId,
          userId,
        );
      }

      if (!chatRoom) {
        throw new Error('Chat room not found or access denied');
      }

      await this.chatRepository.updateChatRoom(roomId, updateChatRoomDto);

      return {
        success: true,
        message: 'Chat room updated successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  async deleteChatRoom(roomId: string, userId: string) {
    try {
      const user = await this.chatRepository.findUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      let chatRoom;

      if (user.type === UserType.ADMIN) {
        chatRoom = await this.chatRepository.findChatRoomByIdForAdmin(roomId);
      } else {
        chatRoom = await this.chatRepository.findChatRoomByCreator(
          roomId,
          userId,
        );
      }

      if (!chatRoom) {
        throw new Error('Chat room not found or access denied');
      }

      await this.chatRepository.updateChatRoom(roomId, { isActive: false });

      return {
        success: true,
        message: 'Chat room deleted successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  async addParticipants(
    roomId: string,
    participantIds: string[],
    userId: string,
  ) {
    try {
      const user = await this.chatRepository.findUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      let chatRoom;

      if (user.type === UserType.ADMIN) {
        chatRoom = await this.chatRepository.findChatRoomByIdForAdmin(roomId);
      } else {
        chatRoom = await this.chatRepository.findChatRoomByCreator(
          roomId,
          userId,
        );
      }

      if (!chatRoom) {
        throw new Error('Chat room not found or access denied');
      }

      if (chatRoom.type === ChatRoomType.PRIVATE) {
        throw new Error(
          'Cannot add participants to private rooms. Private rooms are limited to 2 participants only.',
        );
      }

      const newParticipants = await this.chatRepository.findUsersByIds(
        participantIds,
      );
      chatRoom.participants = [...chatRoom.participants, ...newParticipants];

      await this.chatRepository.saveChatRoom(chatRoom);

      return {
        success: true,
        message: 'Participants added successfully',
        result: chatRoom,
      };
    } catch (error) {
      throw error;
    }
  }

  async removeParticipants(
    roomId: string,
    participantIds: string[],
    userId: string,
  ) {
    try {
      const user = await this.chatRepository.findUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      let chatRoom;

      if (user.type === UserType.ADMIN) {
        chatRoom = await this.chatRepository.findChatRoomByIdForAdmin(roomId);
      } else {
        chatRoom = await this.chatRepository.findChatRoomByCreator(
          roomId,
          userId,
        );
      }

      if (!chatRoom) {
        throw new Error('Chat room not found or access denied');
      }

      if (chatRoom.type === ChatRoomType.PRIVATE) {
        throw new Error(
          'Cannot remove participants from private rooms. Private rooms are limited to 2 participants only.',
        );
      }

      chatRoom.participants = chatRoom.participants.filter(
        (participant) => !participantIds.includes(participant.id),
      );

      await this.chatRepository.saveChatRoom(chatRoom);

      return {
        success: true,
        message: 'Participants removed successfully',
        result: chatRoom,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Creates or returns existing direct chat room between two users
   * Business Rule: Only ONE direct room can exist between two users
   */
  async createDirectRoom(targetUserId: string, userId: string) {
    try {
      const creator = await this.chatRepository.findUserById(userId);
      if (!creator) {
        throw new Error('Creator not found');
      }

      const targetUser = await this.chatRepository.findUserById(targetUserId);
      if (!targetUser) {
        throw new Error('Target user not found');
      }

      const allDirectRooms =
        await this.chatRepository.findPrivateRoomsByParticipants([
          userId,
          targetUserId,
        ]);

      for (const room of allDirectRooms) {
        const roomParticipantIds = room.participants.map((p) => p.id).sort();
        const targetParticipantIds = [userId, targetUserId].sort();

        if (
          roomParticipantIds.length === targetParticipantIds.length &&
          roomParticipantIds.every(
            (id, index) => id === targetParticipantIds[index],
          )
        ) {
          return {
            success: true,
            message: 'Direct chat room already exists',
            result: room,
          };
        }
      }

      const newDirectRoom = await this.chatRepository.createChatRoom({
        name: `Direct Chat: ${creator.name} & ${targetUser.name}`,
        type: ChatRoomType.PRIVATE,
        description: 'Direct message chat room',
        createdBy: creator,
        participants: [creator, targetUser],
      });

      return {
        success: true,
        message: 'Direct chat room created successfully',
        result: newDirectRoom,
      };
    } catch (error) {
      throw error;
    }
  }
}
