import { Test, TestingModule } from '@nestjs/testing';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';
import { UpdateChatRoomDto } from './dto/update-chat-room.dto';
import { ChatRoomType } from '../entities/chat-room.entity';
import { AuthGuard } from '../shared/middleware/auth.guard';

describe('ChatController', () => {
  let controller: ChatController;
  let service: ChatService;

  const mockChatService = {
    createChatRoom: jest.fn(),
    getUserChatRooms: jest.fn(),
    getPublicChatRooms: jest.fn(),
    getChatRoomById: jest.fn(),
    updateChatRoom: jest.fn(),
    deleteChatRoom: jest.fn(),
    addParticipants: jest.fn(),
    removeParticipants: jest.fn(),
  };

  const mockRequest = {
    user: {
      id: 'user-1',
      email: 'test@example.com',
    },
  };

  const mockChatRoom = {
    id: 'room-1',
    name: 'Test Room',
    type: ChatRoomType.PRIVATE,
    description: 'Test room description',
    createdBy: { id: 'user-1', name: 'Test User' },
    participants: [{ id: 'user-1' }, { id: 'user-2' }],
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChatController],
      providers: [
        {
          provide: ChatService,
          useValue: mockChatService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ChatController>(ChatController);
    service = module.get<ChatService>(ChatService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createChatRoom', () => {
    const createChatRoomDto: CreateChatRoomDto = {
      name: 'Test Room',
      type: ChatRoomType.PRIVATE,
      description: 'Test room description',
      participantIds: ['user-2'],
    };

    it('should create a chat room successfully', async () => {
      const expectedResult = {
        success: true,
        message: 'Chat room created successfully',
        result: mockChatRoom,
      };

      mockChatService.createChatRoom.mockResolvedValue(expectedResult);

      const result = await controller.createChatRoom(createChatRoomDto, mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.createChatRoom).toHaveBeenCalledWith(createChatRoomDto, 'user-1');
    });
  });

  describe('getUserChatRooms', () => {
    it('should get user chat rooms successfully', async () => {
      const expectedResult = {
        success: true,
        message: 'Chat rooms fetched successfully',
        result: [mockChatRoom],
      };

      mockChatService.getUserChatRooms.mockResolvedValue(expectedResult);

      const result = await controller.getUserChatRooms(mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.getUserChatRooms).toHaveBeenCalledWith('user-1');
    });
  });

  describe('getPublicChatRooms', () => {
    it('should get public chat rooms successfully', async () => {
      const expectedResult = {
        success: true,
        message: 'Public chat rooms fetched successfully',
        result: [mockChatRoom],
      };

      mockChatService.getPublicChatRooms.mockResolvedValue(expectedResult);

      const result = await controller.getPublicChatRooms();

      expect(result).toEqual(expectedResult);
      expect(service.getPublicChatRooms).toHaveBeenCalled();
    });
  });

  describe('getChatRoomById', () => {
    it('should get chat room by id successfully', async () => {
      const expectedResult = {
        success: true,
        message: 'Chat room fetched successfully',
        result: mockChatRoom,
      };

      mockChatService.getChatRoomById.mockResolvedValue(expectedResult);

      const result = await controller.getChatRoomById('room-1', mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.getChatRoomById).toHaveBeenCalledWith('room-1', 'user-1');
    });
  });

  describe('updateChatRoom', () => {
    const updateChatRoomDto: UpdateChatRoomDto = {
      name: 'Updated Room Name',
      description: 'Updated description',
    };

    it('should update chat room successfully', async () => {
      const expectedResult = {
        success: true,
        message: 'Chat room updated successfully',
      };

      mockChatService.updateChatRoom.mockResolvedValue(expectedResult);

      const result = await controller.updateChatRoom('room-1', updateChatRoomDto, mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.updateChatRoom).toHaveBeenCalledWith('room-1', updateChatRoomDto, 'user-1');
    });
  });

  describe('deleteChatRoom', () => {
    it('should delete chat room successfully', async () => {
      const expectedResult = {
        success: true,
        message: 'Chat room deleted successfully',
      };

      mockChatService.deleteChatRoom.mockResolvedValue(expectedResult);

      const result = await controller.deleteChatRoom('room-1', mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.deleteChatRoom).toHaveBeenCalledWith('room-1', 'user-1');
    });
  });

  describe('addParticipants', () => {
    it('should add participants successfully', async () => {
      const participantIds = ['user-3', 'user-4'];
      const expectedResult = {
        success: true,
        message: 'Participants added successfully',
      };

      mockChatService.addParticipants.mockResolvedValue(expectedResult);

      const result = await controller.addParticipants('room-1', { participantIds }, mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.addParticipants).toHaveBeenCalledWith('room-1', participantIds, 'user-1');
    });
  });

  describe('removeParticipants', () => {
    it('should remove participants successfully', async () => {
      const participantIds = ['user-3'];
      const expectedResult = {
        success: true,
        message: 'Participants removed successfully',
      };

      mockChatService.removeParticipants.mockResolvedValue(expectedResult);

      const result = await controller.removeParticipants('room-1', { participantIds }, mockRequest);

      expect(result).toEqual(expectedResult);
      expect(service.removeParticipants).toHaveBeenCalledWith('room-1', participantIds, 'user-1');
    });
  });
}); 