import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiQuery, ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto, UpdateMyProfileDto } from './dto/update-user.dto';
import { Roles } from '../shared/middleware/role.decorators';
import { UserType } from '../entities/user.entity';
import { AuthGuard } from '../shared/middleware/auth.guard';
import { RolesGuard } from '../shared/middleware/roles.guard';

@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  @ApiQuery({
    name: 'type',
    description: 'Filter users by type',
    enum: [UserType.ALL, UserType.ADMIN, UserType.USER],
    example: UserType.ALL,
    required: false,
  })
  async findAll(@Query('type') type?: string) {
    return await this.usersService.findAll(type);
  }

  @Get('profile')
  @UseGuards(AuthGuard)
  async getProfile(@Request() req) {
    return await this.usersService.findById(req.user.id);
  }

  @Patch('/update-name-password/:id')
  @UseGuards(AuthGuard)
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req,
  ) {
    if (req.user.id !== id && req.user.type !== UserType.ADMIN) {
      throw new Error('Unauthorized');
    }
    return this.usersService.updatePasswordOrName(id, updateUserDto);
  }

  @Patch('/update-my-profile/:id')
  @UseGuards(AuthGuard)
  updateMyProfile(
    @Param('id') id: string,
    @Body() updateMyProfileDto: UpdateMyProfileDto,
    @Request() req,
  ) {
    if (req.user.id !== id) {
      throw new Error('Unauthorized - Can only update own profile');
    }
    return this.usersService.updateMyProfile(id, updateMyProfileDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  remove(@Param('id') id: string, @Request() req) {
    if (req.user.id !== id && req.user.type !== UserType.ADMIN) {
      throw new Error('Unauthorized');
    }
    return this.usersService.remove(id);
  }
}
