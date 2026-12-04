import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../libs/decorators';
import { Role } from '../libs/enums';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  private readonly roleHierarchy: Record<Role, number> = {
    [Role.USER]: 1,
    [Role.ADMIN]: 2,
    [Role.SUPER_ADMIN]: 3,
  };

  canActivate(context: ExecutionContext): boolean {
    const allowedRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!allowedRoles || allowedRoles.length === 0) {
      return true;
    }

    const req = context.switchToHttp().getRequest();
    const userRole = req.user?.role as Role | undefined;

    if (!userRole || !(userRole in this.roleHierarchy)) {
      return false;
    }

    const minRequiredLevel = Math.max(...allowedRoles.map(role => this.roleHierarchy[role]));
    return this.roleHierarchy[userRole] >= minRequiredLevel;
  }
}
