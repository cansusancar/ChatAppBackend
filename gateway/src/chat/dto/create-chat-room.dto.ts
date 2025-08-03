import { IsString, IsOptional, IsEnum, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum ChatRoomType {
  PRIVATE = 'PRIVATE',
  GROUP = 'GROUP',
  PUBLIC = 'PUBLIC',
}

export class CreateChatRoomDto {
  @ApiProperty({
    description: 'Chat room name',
    example: 'General Chat',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Chat room type',
    enum: ChatRoomType,
    example: ChatRoomType.GROUP,
  })
  @IsEnum(ChatRoomType)
  type: ChatRoomType;

  @ApiProperty({
    description: 'Chat room description',
    example: 'General discussion room',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Participant user IDs',
    example: ['user-1', 'user-2'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  participantIds?: string[];
}
