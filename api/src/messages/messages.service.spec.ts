import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MessagesService } from './messages.service';
import { Message, MessageType } from '../entities/message.entity';
import { User } from '../entities/user.entity';
import { ChatRoom } from '../entities/chat-room.entity';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { ChatRoomType } from '../entities/chat-room.entity';

describe('MessagesService', () => {
  let service: MessagesService;
  let messageRepository: Repository<Message>;
  let userRepository: Repository<User>;
  let chatRoomRepository: Repository<ChatRoom>;

  const mockMessageRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    count: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockUserRepository = {
    findOne: jest.fn(),
  };

  const mockChatRoomRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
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

  const mockMessage: Message = {
    id: 'message-1',
    content: 'Hello, test message',
    type: MessageType.TEXT,
    sender: mockUser,
    chatRoom: mockChatRoom,
    readBy: [],
    isEdited: false,
    isDeleted: false,
    deletedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as Message;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MessagesService,
        {
          provide: getRepositoryToken(Message),
          useValue: mockMessageRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(ChatRoom),
          useValue: mockChatRoomRepository,
        },
      ],
    }).compile();

    service = module.get<MessagesService>(MessagesService);
    messageRepository = module.get<Repository<Message>>(getRepositoryToken(Message));
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    chatRoomRepository = module.get<Repository<ChatRoom>>(getRepositoryToken(ChatRoom));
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
      mockUserRepository.findOne.mockResolvedValue(mockUser);
      mockChatRoomRepository.findOne.mockResolvedValue(mockChatRoom);
      mockMessageRepository.create.mockReturnValue(mockMessage);
      mockMessageRepository.save.mockResolvedValue(mockMessage);
      mockMessageRepository.findOne.mockResolvedValue(mockMessage);

      const result = await service.createMessage(createMessageDto, 'user-1');

      expect(result).toEqual({
        success: true,
        message: 'Message sent successfully',
        result: mockMessage,
      });
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'user-1' },
      });
      expect(mockChatRoomRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'room-1' },
        relations: ['participants'],
      });
    });

    it('should throw error when user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(service.createMessage(createMessageDto, 'user-1')).rejects.toThrow('User not found');
    });

    it('should throw error when chat room not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(mockUser);
      mockChatRoomRepository.findOne.mockResolvedValue(null);

      await expect(service.createMessage(createMessageDto, 'user-1')).rejects.toThrow('Chat room not found');
    });

    it('should throw error when user is not participant', async () => {
      const chatRoomWithoutUser = { ...mockChatRoom, participants: [] };
      mockUserRepository.findOne.mockResolvedValue(mockUser);
      mockChatRoomRepository.findOne.mockResolvedValue(chatRoomWithoutUser);

      await expect(service.createMessage(createMessageDto, 'user-1')).rejects.toThrow('You are not a participant in this chat room');
    });
  });

  describe('getRoomMessages', () => {
    it('should get room messages successfully', async () => {
      mockChatRoomRepository.findOne.mockResolvedValue(mockChatRoom);
      mockMessageRepository.find.mockResolvedValue([mockMessage]);
      mockMessageRepository.count.mockResolvedValue(1);

      const result = await service.getRoomMessages('room-1', 'user-1', 1, 50);

      expect(result).toEqual({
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
      });
    });

    it('should throw error when chat room not found', async () => {
      mockChatRoomRepository.findOne.mockResolvedValue(null);

      await expect(service.getRoomMessages('room-1', 'user-1')).rejects.toThrow('Chat room not found');
    });

    it('should throw error when user is not participant', async () => {
      const chatRoomWithoutUser = { ...mockChatRoom, participants: [] };
      mockChatRoomRepository.findOne.mockResolvedValue(chatRoomWithoutUser);

      await expect(service.getRoomMessages('room-1', 'user-1')).rejects.toThrow('You are not a participant in this chat room');
    });
  });

  describe('updateMessage', () => {
    const updateMessageDto: UpdateMessageDto = {
      content: 'Updated message content',
    };

    it('should update message successfully', async () => {
      mockMessageRepository.findOne.mockResolvedValue(mockMessage);
      mockMessageRepository.update.mockResolvedValue({ affected: 1 });

      const result = await service.updateMessage('message-1', updateMessageDto, 'user-1');

      expect(result).toEqual({
        success: true,
        message: 'Message updated successfully',
      });
      expect(mockMessageRepository.update).toHaveBeenCalledWith('message-1', {
        ...updateMessageDto,
        isEdited: true,
      });
    });

    it('should throw error when message not found', async () => {
      mockMessageRepository.findOne.mockResolvedValue(null);

      await expect(service.updateMessage('message-1', updateMessageDto, 'user-1')).rejects.toThrow('Message not found');
    });

    it('should throw error when user is not the sender', async () => {
      const messageWithDifferentSender = { ...mockMessage, sender: { ...mockUser, id: 'user-2' } };
      mockMessageRepository.findOne.mockResolvedValue(messageWithDifferentSender);

      await expect(service.updateMessage('message-1', updateMessageDto, 'user-1')).rejects.toThrow('You can only edit your own messages');
    });
  });

  describe('deleteMessage', () => {
    it('should delete message successfully', async () => {
      mockMessageRepository.findOne.mockResolvedValue(mockMessage);
      mockMessageRepository.update.mockResolvedValue({ affected: 1 });

      const result = await service.deleteMessage('message-1', 'user-1');

      expect(result).toEqual({
        success: true,
        message: 'Message deleted successfully',
      });
      expect(mockMessageRepository.update).toHaveBeenCalledWith('message-1', {
        isDeleted: true,
        deletedAt: expect.any(Date),
      });
    });

    it('should throw error when message not found', async () => {
      mockMessageRepository.findOne.mockResolvedValue(null);

      await expect(service.deleteMessage('message-1', 'user-1')).rejects.toThrow('Message not found');
    });

    it('should throw error when user is not the sender', async () => {
      const messageWithDifferentSender = { ...mockMessage, sender: { ...mockUser, id: 'user-2' } };
      mockMessageRepository.findOne.mockResolvedValue(messageWithDifferentSender);

      await expect(service.deleteMessage('message-1', 'user-1')).rejects.toThrow('You can only delete your own messages');
    });
  });

  describe('markAsRead', () => {
    it('should mark message as read successfully', async () => {
      const messageWithReadBy = { ...mockMessage, readBy: [] };
      mockMessageRepository.findOne.mockResolvedValue(messageWithReadBy);
      mockUserRepository.findOne.mockResolvedValue(mockUser);
      mockMessageRepository.save.mockResolvedValue(messageWithReadBy);

      const result = await service.markAsRead('message-1', 'user-1');

      expect(result).toEqual({
        success: true,
        message: 'Message marked as read',
      });
    });

    it('should not mark message as read if already read', async () => {
      const messageWithReadBy = { ...mockMessage, readBy: [mockUser] };
      mockMessageRepository.findOne.mockResolvedValue(messageWithReadBy);
      mockUserRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.markAsRead('message-1', 'user-1');

      expect(result).toEqual({
        success: true,
        message: 'Message marked as read',
      });
      expect(mockMessageRepository.save).not.toHaveBeenCalled();
    });

    it('should throw error when message not found', async () => {
      mockMessageRepository.findOne.mockResolvedValue(null);

      await expect(service.markAsRead('message-1', 'user-1')).rejects.toThrow('Message not found');
    });

    it('should throw error when user not found', async () => {
      mockMessageRepository.findOne.mockResolvedValue(mockMessage);
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(service.markAsRead('message-1', 'user-1')).rejects.toThrow('User not found');
    });
  });

  describe('getUnreadCount', () => {
    it('should get unread count successfully', async () => {
      const mockQueryBuilder = {
        leftJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(5),
      };
      mockMessageRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.getUnreadCount('room-1', 'user-1');

      expect(result).toEqual({
        success: true,
        message: 'Unread count fetched successfully',
        result: { count: 5 },
      });
    });
  });


}); 