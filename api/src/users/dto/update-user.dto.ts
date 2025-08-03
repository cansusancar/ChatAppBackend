import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiProperty({
    description: 'New user name',
    example: 'John Smith',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'New password',
    example: 'newpassword123',
    required: false,
    minLength: 6,
  })
  @IsOptional()
  @IsString()
  newPassword?: string;
}

export class UpdateMyProfileDto {
  @ApiProperty({
    description: 'New user name',
    example: 'John Smith',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Current password (required for password change)',
    example: 'currentpassword123',
    required: false,
  })
  @IsOptional()
  @IsString()
  currentPassword?: string;

  @ApiProperty({
    description: 'New password',
    example: 'newpassword123',
    required: false,
    minLength: 6,
  })
  @IsOptional()
  @IsString()
  newPassword?: string;
}
