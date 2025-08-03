import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDirectRoomDto {
  @ApiProperty({
    description: 'Target user ID to create direct chat room with',
    example: 'user-2-id',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  targetUserId: string;
}
