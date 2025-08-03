import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { User, UserType } from '../entities/user.entity';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { LoginDto } from '../users/dto/login.dto';
import {
  comparePassword,
  generateHashPassword,
} from '../shared/utility/password-manager';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    try {
      const userExists = await this.userRepository.findOne({
        where: { email: createUserDto.email },
      });
      if (userExists) {
        throw new Error('User already exists');
      }

      const hashedPassword = await generateHashPassword(createUserDto.password);

      const newUser = this.userRepository.create({
        name: createUserDto.name,
        email: createUserDto.email,
        password: hashedPassword,
        type: createUserDto.type as UserType,
        isVerified: true,
      });

      const savedUser = await this.userRepository.save(newUser);

      const token = this.jwtService.sign({
        id: savedUser.id,
        email: savedUser.email,
        name: savedUser.name,
        type: savedUser.type,
      });

      return {
        success: true,
        message: 'User registered successfully',
        result: {
          token,
          user: {
            id: savedUser.id,
            email: savedUser.email,
            name: savedUser.name,
            type: savedUser.type,
          },
        },
      };
    } catch (error) {
      throw error;
    }
  }

  async login(loginDto: LoginDto) {
    try {
      const userExists = await this.userRepository.findOne({
        where: { email: loginDto.email },
      });
      if (!userExists) {
        throw new Error('Invalid email or password');
      }

      const isPasswordMatch = await comparePassword(
        loginDto.password,
        userExists.password,
      );
      if (!isPasswordMatch) {
        throw new Error('Invalid email or password');
      }
      const token = this.jwtService.sign({
        id: userExists.id,
        email: userExists.email,
        name: userExists.name,
        type: userExists.type,
      });

      return {
        success: true,
        message: 'Login successful',
        result: {
          token,
          user: {
            id: userExists.id,
            name: userExists.name,
            email: userExists.email,
            type: userExists.type,
            avatar: userExists.avatar,
            isOnline: userExists.isOnline,
          },
        },
      };
    } catch (error) {
      throw error;
    }
  }
}
