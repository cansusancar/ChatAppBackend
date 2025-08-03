import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);

  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;

    this.logger.debug(`Auth check for ${method} ${url}`);

    try {
      const authHeader = request.headers.authorization;

      if (!authHeader) {
        this.logger.warn(`Missing authorization header for ${method} ${url}`);
        throw new UnauthorizedException('Missing authorization header');
      }

      if (!authHeader.startsWith('Bearer ')) {
        this.logger.warn(`Invalid authorization format for ${method} ${url}`);
        throw new UnauthorizedException(
          'Invalid authorization format. Use Bearer token',
        );
      }

      const token = authHeader.substring(7);

      if (!token || token.trim() === '') {
        this.logger.warn(`Empty token for ${method} ${url}`);
        throw new UnauthorizedException('Empty authorization token');
      }

      const decodedData: any = this.jwtService.verify(token);

      if (decodedData.exp && Date.now() >= decodedData.exp * 1000) {
        this.logger.warn(`Expired token for ${method} ${url}`);
        throw new UnauthorizedException('Token has expired');
      }

      if (!decodedData.id) {
        this.logger.warn(
          `Invalid token payload - missing user ID for ${method} ${url}`,
        );
        throw new UnauthorizedException('Invalid token payload');
      }

      request.user = {
        id: decodedData.id,
        email: decodedData.email,
        name: decodedData.name,
        type: decodedData.type,
        iat: decodedData.iat,
        exp: decodedData.exp,
      };

      this.logger.debug(
        `Auth successful for user ${decodedData.id} on ${method} ${url}`,
      );
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      if (error.name === 'JsonWebTokenError') {
        this.logger.warn(
          `Invalid JWT token for ${method} ${url}: ${error.message}`,
        );
        throw new UnauthorizedException('Invalid token');
      }

      if (error.name === 'TokenExpiredError') {
        this.logger.warn(`Expired JWT token for ${method} ${url}`);
        throw new UnauthorizedException('Token has expired');
      }

      this.logger.error(`Auth error for ${method} ${url}:`, error);
      throw new UnauthorizedException('Authentication failed');
    }
  }
}
