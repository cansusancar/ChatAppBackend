import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenValidator {
  private readonly logger = new Logger(TokenValidator.name);

  constructor(private readonly jwtService: JwtService) {}

  validateToken(token: string): any {
    try {
      if (!token || token.trim() === '') {
        throw new UnauthorizedException('Empty token provided');
      }

      const decodedData: any = this.jwtService.verify(token);

      if (decodedData.exp && Date.now() >= decodedData.exp * 1000) {
        throw new UnauthorizedException('Token has expired');
      }

      if (!decodedData.id) {
        throw new UnauthorizedException(
          'Invalid token payload - missing user ID',
        );
      }

      return decodedData;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      if (error.name === 'JsonWebTokenError') {
        this.logger.warn(`Invalid JWT token: ${error.message}`);
        throw new UnauthorizedException('Invalid token');
      }

      if (error.name === 'TokenExpiredError') {
        this.logger.warn('Expired JWT token');
        throw new UnauthorizedException('Token has expired');
      }

      this.logger.error('Token validation error:', error);
      throw new UnauthorizedException('Token validation failed');
    }
  }

  extractTokenFromHeader(authHeader: string): string {
    if (!authHeader) {
      throw new UnauthorizedException('Missing authorization header');
    }

    if (!authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Invalid authorization format. Use Bearer token',
      );
    }

    const token = authHeader.substring(7);

    if (!token || token.trim() === '') {
      throw new UnauthorizedException('Empty authorization token');
    }

    return token;
  }
}
