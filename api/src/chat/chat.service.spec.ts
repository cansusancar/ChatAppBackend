import { Test, TestingModule } from '@nestjs/testing';
import { ChatService } from './chat.service';
import { ChatRepository } from './chat.repository';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';
import { UpdateChatRoomDto } from './dto/update-chat-room.dto';
import { ChatRoomType } from '../entities/chat-room.entity';
import { User } from '../entities/user.entity';
import { ChatRoom } from '../entities/chat-room.entity';

describe('ChatService', () => {
  let service: ChatService;
  let chatRepository: ChatRepository;

  const mockChatRepository = {
    findUserById: jest.fn(),
    findPrivateRoomsByParticipants: jest.fn(),
    findUsersByIds: jest.fn(),
    createChatRoom: jest.fn(),
    findUserChatRooms: jest.fn(),
    findPublicChatRooms: jest.fn(),
    findChatRoomById: jest.fn(),
    findChatRoomByCreator: jest.fn(),
    updateChatRoom: jest.fn(),
    saveChatRoom: jest.fn(),
  };

  const mockUser: User = {
    id: 'user-1',
    name: 'Test User',
    email: 'test@example.com',
    password: 'hashedPassword',
    type: 'USER' as any,
    isVerified: true,
    otp: null,
    otpExpiryTime: null,
    avatar: null,
    isOnline: false,
    lastSeen: null,
    messages: [],
    createdChatRooms: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  } as User;

  const mockChatRoom: ChatRoom = {
    id: 'room-1',
    name: 'Test Room',
    type: ChatRoomType.PRIVATE,
    description: 'Test room description',
    avatar: null,
    createdBy: mockUser,
    participants: [mockUser],
    messages: [],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as ChatRoom;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        {
          provide: ChatRepository,
          useValue: mockChatRepository,
        },
      ],
    }).compile();

    service = module.get<ChatService>(ChatService);
    chatRepository = module.get<ChatRepository>(ChatRepository);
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
      const participantUser = { ...mockUser, id: 'user-2' };

      mockChatRepository.findUserById.mockResolvedValue(mockUser);
      mockChatRepository.findPrivateRoomsByParticipants.mockResolvedValue([]);
      mockChatRepository.findUsersByIds.mockResolvedValue([participantUser]);
      mockChatRepository.createChatRoom.mockResolvedValue(mockChatRoom);

      const result = await service.createChatRoom(createChatRoomDto, 'user-1');

      expect(result).toEqual({
        success: true,
        message: 'Chat room created successfully',
        result: mockChatRoom,
      });
      expect(mockChatRepository.findUserById).toHaveBeenCalledWith('user-1');
      expect(mockChatRepository.findUsersByIds).toHaveBeenCalledWith([
        'user-2',
      ]);
    });

    it('should return existing room if private room already exists', async () => {
      const existingRoom = {
        ...mockChatRoom,
        id: 'existing-room',
        participants: [
          { ...mockUser, id: 'user-1' },
          { ...mockUser, id: 'user-2' },
        ],
      };

      mockChatRepository.findUserById.mockResolvedValue(mockUser);
      mockChatRepository.findPrivateRoomsByParticipants.mockResolvedValue([
        existingRoom,
      ]);

      const result = await service.createChatRoom(createChatRoomDto, 'user-1');

      expect(result).toEqual({
        success: true,
        message: 'Chat room already exists between these users',
        result: existingRoom,
      });
    });

    it('should throw error when user not found', async () => {
      mockChatRepository.findUserById.mockResolvedValue(null);

      await expect(
        service.createChatRoom(createChatRoomDto, 'user-1'),
      ).rejects.toThrow('User not found');
    });
  });

  describe('getUserChatRooms', () => {
    it('should get user chat rooms successfully', async () => {
      mockChatRepository.findUserChatRooms.mockResolvedValue([mockChatRoom]);

      const result = await service.getUserChatRooms('user-1');

      expect(result).toEqual({
        success: true,
        message: 'Chat rooms fetched successfully',
        result: [mockChatRoom],
      });
      expect(mockChatRepository.findUserChatRooms).toHaveBeenCalledWith(
        'user-1',
      );
    });
  });

  describe('getPublicChatRooms', () => {
    it('should get public chat rooms successfully', async () => {
      mockChatRepository.findPublicChatRooms.mockResolvedValue([mockChatRoom]);

      const result = await service.getPublicChatRooms();

      expect(result).toEqual({
        success: true,
        message: 'Public chat rooms fetched successfully',
        result: [mockChatRoom],
      });
      expect(mockChatRepository.findPublicChatRooms).toHaveBeenCalled();
    });
  });

  describe('getChatRoomById', () => {
    it('should get chat room by id successfully', async () => {
      mockChatRepository.findChatRoomById.mockResolvedValue(mockChatRoom);

      const result = await service.getChatRoomById('room-1', 'user-1');

      expect(result).toEqual({
        success: true,
        message: 'Chat room fetched successfully',
        result: mockChatRoom,
      });
      expect(mockChatRepository.findChatRoomById).toHaveBeenCalledWith(
        'room-1',
        'user-1',
      );
    });

    it('should throw error when chat room not found', async () => {
      mockChatRepository.findChatRoomById.mockResolvedValue(null);

      await expect(service.getChatRoomById('room-1', 'user-1')).rejects.toThrow(
        'Chat room not found or access denied',
      );
    });
  });

  describe('updateChatRoom', () => {
    const updateChatRoomDto: UpdateChatRoomDto = {
      name: 'Updated Room Name',
      description: 'Updated description',
    };

    it('should update chat room successfully', async () => {
      mockChatRepository.findChatRoomByCreator.mockResolvedValue(mockChatRoom);
      mockChatRepository.updateChatRoom.mockResolvedValue({ affected: 1 });

      const result = await service.updateChatRoom(
        'room-1',
        updateChatRoomDto,
        'user-1',
      );

      expect(result).toEqual({
        success: true,
        message: 'Chat room updated successfully',
      });
      expect(mockChatRepository.updateChatRoom).toHaveBeenCalledWith(
        'room-1',
        updateChatRoomDto,
      );
    });

    it('should throw error when chat room not found or user is not creator', async () => {
      mockChatRepository.findChatRoomByCreator.mockResolvedValue(null);

      await expect(
        service.updateChatRoom('room-1', updateChatRoomDto, 'user-1'),
      ).rejects.toThrow('Chat room not found or access denied');
    });
  });

  describe('deleteChatRoom', () => {
    it('should delete chat room successfully', async () => {
      mockChatRepository.findChatRoomByCreator.mockResolvedValue(mockChatRoom);
      mockChatRepository.updateChatRoom.mockResolvedValue({ affected: 1 });

      const result = await service.deleteChatRoom('room-1', 'user-1');

      expect(result).toEqual({
        success: true,
        message: 'Chat room deleted successfully',
      });
      expect(mockChatRepository.updateChatRoom).toHaveBeenCalledWith('room-1', {
        isActive: false,
      });
    });

    it('should throw error when chat room not found or user is not creator', async () => {
      mockChatRepository.findChatRoomByCreator.mockResolvedValue(null);

      await expect(service.deleteChatRoom('room-1', 'user-1')).rejects.toThrow(
        'Chat room not found or access denied',
      );
    });
  });

  describe('addParticipants', () => {
    it('should add participants successfully', async () => {
      const newParticipant = { ...mockUser, id: 'user-3' };
      const chatRoomWithParticipants = {
        ...mockChatRoom,
        participants: [mockUser],
      };

      mockChatRepository.findChatRoomByCreator.mockResolvedValue(
        chatRoomWithParticipants,
      );
      mockChatRepository.findUsersByIds.mockResolvedValue([newParticipant]);
      mockChatRepository.saveChatRoom.mockResolvedValue(
        chatRoomWithParticipants,
      );

      const result = await service.addParticipants(
        'room-1',
        ['user-3'],
        'user-1',
      );

      expect(result).toEqual({
        success: true,
        message: 'Participants added successfully',
      });
      expect(mockChatRepository.findUsersByIds).toHaveBeenCalledWith([
        'user-3',
      ]);
    });

    it('should throw error when chat room not found or user is not creator', async () => {
      mockChatRepository.findChatRoomByCreator.mockResolvedValue(null);

      await expect(
        service.addParticipants('room-1', ['user-3'], 'user-1'),
      ).rejects.toThrow('Chat room not found or access denied');
    });
  });

  describe('removeParticipants', () => {
    it('should remove participants successfully', async () => {
      const participantToRemove = { ...mockUser, id: 'user-3' };
      const chatRoomWithParticipants = {
        ...mockChatRoom,
        participants: [mockUser, participantToRemove],
      };

      mockChatRepository.findChatRoomByCreator.mockResolvedValue(
        chatRoomWithParticipants,
      );
      mockChatRepository.saveChatRoom.mockResolvedValue(
        chatRoomWithParticipants,
      );

      const result = await service.removeParticipants(
        'room-1',
        ['user-3'],
        'user-1',
      );

      expect(result).toEqual({
        success: true,
        message: 'Participants removed successfully',
      });
      expect(mockChatRepository.saveChatRoom).toHaveBeenCalledWith(
        expect.objectContaining({
          participants: [mockUser],
        }),
      );
    });

    it('should throw error when chat room not found or user is not creator', async () => {
      mockChatRepository.findChatRoomByCreator.mockResolvedValue(null);

      await expect(
        service.removeParticipants('room-1', ['user-3'], 'user-1'),
      ).rejects.toThrow('Chat room not found or access denied');
    });
  });
});
