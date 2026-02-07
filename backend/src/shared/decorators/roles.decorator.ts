import { SetMetadata } from '@nestjs/common';
import { Role } from '../constants/roles.constant';

export const ROLES_KEY = 'roles';

/**
 * Decorator to specify which roles can access an endpoint
 * @example @Roles(Role.ADMIN, Role.SELLER)
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
