import {
  Injectable,
  HttpException,
  HttpStatus,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { TokenValidator } from '../shared/utils/token-validator.util';
import { API_CONFIG } from '../config/api.config';

@Injectable()
export class MessagesGatewayService {
  private readonly logger = new Logger(MessagesGatewayService.name);
  private readonly backendUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly tokenValidator: TokenValidator,
  ) {
    this.backendUrl = API_CONFIG.BASE_URL;
    this.logger.log(
      `Messages Gateway Service initialized with backend URL: ${this.backendUrl}`,
    );
  }

  async createMessage(createMessageDto: any, authToken?: string) {
    const startTime = Date.now();

    try {
      if (!authToken) {
        throw new UnauthorizedException('Authentication token required');
      }

      const userData = this.tokenValidator.validateToken(authToken);

      const headers: any = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      };

      const backendMessageDto = {
        ...createMessageDto,
        chatRoomId: createMessageDto.roomId || createMessageDto.chatRoomId,
      };

      if (backendMessageDto.roomId) {
        delete backendMessageDto.roomId;
      }
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.backendUrl}/api/v1/messages`,
          backendMessageDto,
          { headers },
        ),
      );

      this.logger.log(
        `Message created successfully in ${Date.now() - startTime}ms`,
      );
      return (response as any).data;
    } catch (error) {
      this.logger.error('Failed to create message', {
        error: error.message,
        status: error.response?.status,
        backendUrl: this.backendUrl,
        roomId: createMessageDto.roomId,
        responseTime: `${Date.now() - startTime}ms`,
      });

      throw new HttpException(
        error.response?.data?.message || 'Failed to create message',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getRoomMessages(
    roomId: string,
    page: number,
    limit: number,
    authToken?: string,
  ) {
    try {
      const headers: any = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.backendUrl}/api/v1/messages/room/${roomId}?page=${page}&limit=${limit}`,
          { headers },
        ),
      );
      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to get room messages',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateMessage(
    messageId: string,
    updateMessageDto: any,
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
        this.httpService.patch(
          `${this.backendUrl}/api/v1/messages/${messageId}`,
          updateMessageDto,
          { headers },
        ),
      );
      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to update message',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async deleteMessage(messageId: string, authToken?: string) {
    try {
      const headers: any = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.delete(
          `${this.backendUrl}/api/v1/messages/${messageId}`,
          { headers },
        ),
      );
      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to delete message',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async markAsRead(messageId: string, authToken?: string) {
    const startTime = Date.now();

    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.backendUrl}/api/v1/messages/${messageId}/read`,
          {},
          { headers },
        ),
      );

      return (response as any).data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new HttpException(
          {
            message: 'Message not found',
            error: 'MESSAGE_NOT_FOUND',
            statusCode: 404,
            details: `Message with ID '${messageId}' does not exist`,
          },
          HttpStatus.NOT_FOUND,
        );
      }

      if (error.response?.status === 403) {
        throw new HttpException(
          {
            message: 'You are not a participant in this chat room',
            error: 'NOT_PARTICIPANT',
            statusCode: 403,
            details:
              'You cannot mark messages as read in rooms you are not part of',
          },
          HttpStatus.FORBIDDEN,
        );
      }

      if (error.response?.status === 400) {
        throw new HttpException(
          {
            message: 'Invalid message ID',
            error: 'INVALID_MESSAGE_ID',
            statusCode: 400,
            details: 'The provided message ID is not valid',
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      this.logger.error('Failed to mark message as read', {
        error: error.message,
        status: error.response?.status,
        messageId,
        backendUrl: this.backendUrl,
        responseTime: `${Date.now() - startTime}ms`,
      });

      throw new HttpException(
        {
          message:
            error.response?.data?.message || 'Failed to mark message as read',
          error: error.response?.data?.error || 'INTERNAL_ERROR',
          statusCode:
            error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        },
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getUnreadCount(roomId: string, authToken?: string) {
    try {
      const headers: any = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.backendUrl}/api/v1/messages/room/${roomId}/unread-count`,
          { headers },
        ),
      );
      return (response as any).data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to get unread count',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
