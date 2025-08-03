import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    console.log('🔍 [ROLES GUARD] Required roles:', requiredRoles);

    if (!requiredRoles) {
      console.log('🔍 [ROLES GUARD] No roles required, allowing access');
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    console.log('🔍 [ROLES GUARD] User from request:', user);
    console.log('🔍 [ROLES GUARD] User type:', user?.type);

    if (!user) {
      console.log('🔍 [ROLES GUARD] ❌ No user found in request');
      throw new ForbiddenException('User not found in request');
    }

    if (!user.type) {
      console.log('🔍 [ROLES GUARD] ❌ No user type found');
      throw new ForbiddenException('User type not found');
    }

    const hasRequiredRole = requiredRoles.some((role) => user.type === role);
    console.log('🔍 [ROLES GUARD] Has required role:', hasRequiredRole);

    if (!hasRequiredRole) {
      console.log('🔍 [ROLES GUARD] ❌ User does not have required role');
      throw new ForbiddenException(
        `User type '${user.type}' does not have required roles: ${requiredRoles.join(', ')}`,
      );
    }

    console.log('🔍 [ROLES GUARD] ✅ Access granted');
    return true;
  }
}
