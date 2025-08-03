import { IsString, IsEnum, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ChatRoomType } from '../../entities/chat-room.entity';

export class CreateChatRoomDto {
  @ApiProperty({
    description: 'Chat room name',
    example: 'General Chat',
    minLength: 1,
    maxLength: 255
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Chat room type',
    enum: ChatRoomType,
    example: ChatRoomType.PRIVATE,
    default: ChatRoomType.PRIVATE
  })
  @IsEnum(ChatRoomType)
  type: ChatRoomType;

  @ApiProperty({
    description: 'Chat room description',
    example: 'A general chat room for all users',
    required: false
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Array of participant user IDs',
    example: ['user-id-1', 'user-id-2'],
    required: false,
    type: [String]
  })
  @IsOptional()
  @IsArray()
  participantIds?: string[];
} 