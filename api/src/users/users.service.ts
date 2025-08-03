import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserType } from '../entities/user.entity';
import { UpdateUserDto, UpdateMyProfileDto } from './dto/update-user.dto';
import { generateHashPassword } from '../shared/utility/password-manager';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(type?: string) {
    try {
      let whereClause = {};

      if (type && type !== UserType.ALL) {
        whereClause = { type: type as UserType };
      }

      const users = await this.userRepository.find({
        where: whereClause,
        select: [
          'id',
          'name',
          'email',
          'type',
          'avatar',
          'isOnline',
          'lastSeen',
          'createdAt',
        ],
      });
      return {
        success: true,
        message: 'Users fetched successfully',
        result: users,
      };
    } catch (error) {
      throw error;
    }
  }

  async updatePasswordOrName(
    id: string,
    updatePasswordOrNameDto: UpdateUserDto,
  ) {
    try {
      const user = await this.userRepository.findOne({
        where: { id },
      });
      if (!user) {
        throw new Error('User not found');
      }

      const updateData: any = {};

      if (updatePasswordOrNameDto.name) {
        updateData.name = updatePasswordOrNameDto.name;
      }

      if (updatePasswordOrNameDto.newPassword) {
        updateData.password = await generateHashPassword(
          updatePasswordOrNameDto.newPassword,
        );
      }

      await this.userRepository.update(id, updateData);

      return {
        success: true,
        message: 'User updated successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  async updateMyProfile(id: string, updateMyProfileDto: UpdateMyProfileDto) {
    try {
      const user = await this.userRepository.findOne({
        where: { id },
      });
      if (!user) {
        throw new Error('User not found');
      }

      const updateData: any = {};

      if (updateMyProfileDto.name) {
        updateData.name = updateMyProfileDto.name;
      }

      if (updateMyProfileDto.newPassword) {
        if (!updateMyProfileDto.currentPassword) {
          throw new Error('Current password is required to change password');
        }

        const isCurrentPasswordValid = await this.validatePassword(
          updateMyProfileDto.currentPassword,
          user.password,
        );

        if (!isCurrentPasswordValid) {
          throw new Error('Current password is incorrect');
        }

        updateData.password = await generateHashPassword(
          updateMyProfileDto.newPassword,
        );
      }

      await this.userRepository.update(id, updateData);

      return {
        success: true,
        message: 'Profile updated successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  private async validatePassword(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    const { comparePassword } = await import(
      '../shared/utility/password-manager'
    );
    return comparePassword(plainPassword, hashedPassword);
  }

  async updateOnlineStatus(id: string, isOnline: boolean) {
    try {
      await this.userRepository.update(id, {
        isOnline,
        lastSeen: isOnline ? null : new Date(),
      });
      return {
        success: true,
        message: 'Online status updated successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  async findById(id: string) {
    try {
      const user = await this.userRepository.findOne({
        where: { id },
        select: [
          'id',
          'name',
          'email',
          'type',
          'avatar',
          'isOnline',
          'lastSeen',
          'createdAt',
        ],
      });
      if (!user) {
        throw new Error('User not found');
      }
      return {
        success: true,
        message: 'User fetched successfully',
        result: user,
      };
    } catch (error) {
      throw error;
    }
  }

  async remove(id: string) {
    try {
      const user = await this.userRepository.findOne({
        where: { id },
      });
      if (!user) {
        throw new Error('User not found');
      }
      await this.userRepository.remove(user);
      return {
        success: true,
        message: 'User deleted successfully',
      };
    } catch (error) {
      throw error;
    }
  }
}
