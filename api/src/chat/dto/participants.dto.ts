import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, ArrayMinSize } from 'class-validator';

export class ParticipantsDto {
  @ApiProperty({
    description: 'Array of user IDs to add/remove as participants',
    example: ['user-123', 'user-456'],
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  participantIds: string[];
}
