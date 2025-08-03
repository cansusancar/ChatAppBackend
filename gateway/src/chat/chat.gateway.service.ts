import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ChatGatewayService {
  private readonly backendUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.backendUrl = this.configService.get<string>(
      'BACKEND_URL',
      'http://localhost:3100',
    );
  }

  async createChatRoom(createChatRoomDto: any, authToken?: string) {
    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.backendUrl}/api/v1/chat/rooms`,
          createChatRoomDto,
          { headers },
        ),
      );

      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to create chat room',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async createDirectRoom(targetUserId: string, authToken?: string) {
    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.backendUrl}/api/v1/chat/rooms/direct`,
          { targetUserId },
          { headers },
        ),
      );

      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to create direct room',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getUserChatRooms(authToken?: string) {
    try {
      const headers: any = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.backendUrl}/api/v1/chat/rooms`, {
          headers,
        }),
      );
      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to get user chat rooms',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getPublicChatRooms() {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.backendUrl}/api/v1/chat/public-rooms`),
      );
      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to get public chat rooms',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getChatRoomById(roomId: string, authToken?: string) {
    try {
      const headers: any = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.backendUrl}/api/v1/chat/rooms/${roomId}`, {
          headers,
        }),
      );
      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to get chat room',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateChatRoom(roomId: string, updateData: any, authToken?: string) {
    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.patch(
          `${this.backendUrl}/api/v1/chat/rooms/${roomId}`,
          updateData,
          { headers },
        ),
      );
      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to update chat room',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async deleteChatRoom(roomId: string, authToken?: string) {
    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.delete(
          `${this.backendUrl}/api/v1/chat/rooms/${roomId}`,
          { headers },
        ),
      );
      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to delete chat room',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async addParticipants(
    roomId: string,
    participantIds: string[],
    authToken?: string,
  ) {
    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.backendUrl}/api/v1/chat/rooms/${roomId}/participants`,
          { participantIds },
          { headers },
        ),
      );
      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to add participants',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async removeParticipants(
    roomId: string,
    participantIds: string[],
    authToken?: string,
  ) {
    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.delete(
          `${this.backendUrl}/api/v1/chat/rooms/${roomId}/participants`,
          {
            data: { participantIds },
            headers,
          },
        ),
      );
      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to remove participants',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
