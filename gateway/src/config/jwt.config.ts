import { JwtModuleOptions } from '@nestjs/jwt';

export const jwtConfig: JwtModuleOptions = {
  secret: 'your-secret-key', // API ile aynı secret
  signOptions: { expiresIn: '24h' },
};
