import {
  Controller,
  Get,
  Patch,
  Body,
  Headers,
  UseGuards,
  Request,
  Param,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { UsersGatewayService } from './users.gateway.service';
import { AuthGuard } from '../shared/middleware/auth.guard';
import { RolesGuard } from '../shared/middleware/roles.guard';
import { Roles } from '../shared/middleware/role.decorators';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateMyProfileDto } from './dto/update-my-profile.dto';
import { UserType } from './dto/user-type.enum';

@ApiTags('ChatApp Users Gateway')
@ApiBearerAuth('JWT-auth')
@Controller('users')
export class UsersGatewayController {
  constructor(private readonly usersGatewayService: UsersGatewayService) {}

  @UseGuards(AuthGuard)
  @Get('profile')
  @ApiOperation({ summary: 'Get user profile' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getProfile(@Request() req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.usersGatewayService.getProfile(token);
  }

  @UseGuards(AuthGuard)
  @Patch('profile')
  @ApiOperation({
    summary:
      'Update current user profile (requires current password for password change)',
  })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Current password is incorrect' })
  updateMyProfile(
    @Body() updateMyProfileDto: UpdateMyProfileDto,
    @Request() req,
  ) {
    const userId = req.user.id;
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.usersGatewayService.updateMyProfile(
      userId,
      updateMyProfileDto,
      token,
    );
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  @Patch('update-name-password/:id')
  @ApiOperation({ summary: 'Update user by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  updateUserById(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req,
  ) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.usersGatewayService.updateProfile(id, updateUserDto, token);
  }
}
