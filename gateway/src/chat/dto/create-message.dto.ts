import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMessageDto {
  @ApiProperty({
    description: 'Message content',
    example: 'Hello, how are you?',
  })
  @IsString()
  content: string;

  @ApiProperty({
    description: 'Chat room ID where message will be sent',
    example: 'room-123',
  })
  @IsString()
  chatRoomId: string;

  @ApiProperty({
    description: 'Message type (text, image, file, etc.)',
    example: 'text',
    required: false,
  })
  @IsOptional()
  @IsString()
  type?: string;
}
