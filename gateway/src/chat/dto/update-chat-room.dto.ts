import { IsOptional, IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum ChatRoomType {
  PRIVATE = 'PRIVATE',
  GROUP = 'PUBLIC',
}

export class UpdateChatRoomDto {
  @ApiProperty({
    description: 'New chat room name',
    example: 'Updated Chat Room',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'New chat room description',
    example: 'Updated description for the chat room',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'New chat room avatar URL',
    example: 'https://example.com/avatar.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiProperty({
    description: 'Chat room type (PRIVATE or GROUP)',
    enum: ChatRoomType,
    example: ChatRoomType.GROUP,
    required: false,
  })
  @IsOptional()
  @IsEnum(ChatRoomType)
  type?: ChatRoomType;
}
