import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { NextFunction, Request, Response } from 'express';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { decodeAuthToken } from '../utility/token-generator';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  async use(req: Request | any, res: Response, next: NextFunction) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new UnauthorizedException('Missing or invalid authorization header');
      }
      
      const token = authHeader.substring(7);
      const decodedData: any = decodeAuthToken(token);
      
      const user = await this.userRepository.findOne({
        where: { id: decodedData.id },
        select: ['id', 'name', 'email', 'type', 'avatar', 'isOnline', 'lastSeen', 'createdAt'],
      });
      
      if (!user) {
        throw new UnauthorizedException('Unauthorized');
      }
      
      req.user = user;
      next();
    } catch (error) {
      throw new UnauthorizedException(error.message);
    }
  }
}
