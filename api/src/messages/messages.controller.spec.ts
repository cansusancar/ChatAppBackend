import { Test, TestingModule } from '@nestjs/testing';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { MessageType } from '../entities/message.entity';
import { AuthGuard } from '../shared/middleware/auth.guard';

describe('MessagesController', () => {
  let controller: MessagesController;
  let service: MessagesService;

  const mockMessagesService = {
    createMessage: jest.fn(),
    getRoomMessages: jest.fn(),
    updateMessage: jest.fn(),
    deleteMessage: jest.fn(),
    markAsRead: jest.fn(),
    getUnreadCount: jest.fn(),
  };

  const mockRequest = {
    user: {
      id: 'user-1',
      email: 'test@example.com',
    },
  };

  const mockMessage = {
    id: 'message-1',
    content: 'Hello, test message',
    type: MessageType.TEXT,
    sender: { id: 'user-1', email: 'test@example.com' },
    chatRoom: { id: 'room-1', name: 'Test Room' },
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MessagesController],
      providers: [
        {
          provide: MessagesService,
          useValue: mockMessagesService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<MessagesController>(MessagesController);
    service = module.get<MessagesService>(MessagesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createMessage', () => {
    const createMessageDto: CreateMessageDto = {
      content: 'Hello, test message',
      chatRoomId: 'room-1',
      type: MessageType.TEXT,
    };

    it('should create a message successfully', async () => {
      const expectedResult = {
        success: true,
        message: 'Message sent successfully',
        result: mockMessage,
      };

      mockMessagesService.createMessage.mockResolvedValue(expectedResult);

      const result = await controller.createMessage(createMessageDto, mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.createMessage).toHaveBeenCalledWith(createMessageDto, 'user-1');
    });
  });

  describe('getRoomMessages', () => {
    it('should get room messages successfully with default pagination', async () => {
      const expectedResult = {
        success: true,
        message: 'Messages fetched successfully',
        result: {
          messages: [mockMessage],
          pagination: {
            page: 1,
            limit: 50,
            total: 1,
            pages: 1,
          },
        },
      };

      mockMessagesService.getRoomMessages.mockResolvedValue(expectedResult);

      const result = await controller.getRoomMessages('room-1', mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.getRoomMessages).toHaveBeenCalledWith('room-1', 'user-1', 1, 50);
    });

    it('should get room messages with custom pagination', async () => {
      const expectedResult = {
        success: true,
        message: 'Messages fetched successfully',
        result: {
          messages: [mockMessage],
          pagination: {
            page: 2,
            limit: 10,
            total: 1,
            pages: 1,
          },
        },
      };

      mockMessagesService.getRoomMessages.mockResolvedValue(expectedResult);

      const result = await controller.getRoomMessages('room-1', mockRequest, '2', '10');

      expect(result).toEqual(expectedResult);
      expect(service.getRoomMessages).toHaveBeenCalledWith('room-1', 'user-1', 2, 10);
    });

    it('should handle invalid page parameter', async () => {
      const expectedResult = {
        success: true,
        message: 'Messages fetched successfully',
        result: {
          messages: [mockMessage],
          pagination: {
            page: 1,
            limit: 50,
            total: 1,
            pages: 1,
          },
        },
      };

      mockMessagesService.getRoomMessages.mockResolvedValue(expectedResult);

      const result = await controller.getRoomMessages('room-1', mockRequest, 'invalid', '50');

      expect(result).toEqual(expectedResult);
      expect(service.getRoomMessages).toHaveBeenCalledWith('room-1', 'user-1', 1, 50);
    });

    it('should handle invalid limit parameter', async () => {
      const expectedResult = {
        success: true,
        message: 'Messages fetched successfully',
        result: {
          messages: [mockMessage],
          pagination: {
            page: 1,
            limit: 50,
            total: 1,
            pages: 1,
          },
        },
      };

      mockMessagesService.getRoomMessages.mockResolvedValue(expectedResult);

      const result = await controller.getRoomMessages('room-1', mockRequest, '1', 'invalid');

      expect(result).toEqual(expectedResult);
      expect(service.getRoomMessages).toHaveBeenCalledWith('room-1', 'user-1', 1, 50);
    });
  });

  describe('updateMessage', () => {
    const updateMessageDto: UpdateMessageDto = {
      content: 'Updated message content',
    };

    it('should update message successfully', async () => {
      const expectedResult = {
        success: true,
        message: 'Message updated successfully',
      };

      mockMessagesService.updateMessage.mockResolvedValue(expectedResult);

      const result = await controller.updateMessage('message-1', updateMessageDto, mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.updateMessage).toHaveBeenCalledWith('message-1', updateMessageDto, 'user-1');
    });
  });

  describe('deleteMessage', () => {
    it('should delete message successfully', async () => {
      const expectedResult = {
        success: true,
        message: 'Message deleted successfully',
      };

      mockMessagesService.deleteMessage.mockResolvedValue(expectedResult);

      const result = await controller.deleteMessage('message-1', mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.deleteMessage).toHaveBeenCalledWith('message-1', 'user-1');
    });
  });

  describe('markAsRead', () => {
    it('should mark message as read successfully', async () => {
      const expectedResult = {
        success: true,
        message: 'Message marked as read',
      };

      mockMessagesService.markAsRead.mockResolvedValue(expectedResult);

      const result = await controller.markAsRead('message-1', mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.markAsRead).toHaveBeenCalledWith('message-1', 'user-1');
    });
  });

  describe('getUnreadCount', () => {
    it('should get unread count successfully', async () => {
      const expectedResult = {
        success: true,
        message: 'Unread count fetched successfully',
        result: { count: 5 },
      };

      mockMessagesService.getUnreadCount.mockResolvedValue(expectedResult);

      const result = await controller.getUnreadCount('room-1', mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.getUnreadCount).toHaveBeenCalledWith('room-1', 'user-1');
    });
  });
}); 