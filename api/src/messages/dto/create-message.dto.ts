import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MessageType } from '../../entities/message.entity';

export class CreateMessageDto {
  @ApiProperty({
    description: 'Message content',
    example: 'Hello, how are you?',
    minLength: 1
  })
  @IsString()
  content: string;

  @ApiProperty({
    description: 'Chat room ID where message will be sent',
    example: 'room-id-123'
  })
  @IsString()
  chatRoomId: string;

  @ApiProperty({
    description: 'Message type',
    enum: MessageType,
    example: MessageType.TEXT,
    default: MessageType.TEXT
  })
  @IsEnum(MessageType)
  type: MessageType;
} 