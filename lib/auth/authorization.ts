import type { UserInfo } from '@/types/api';

export const SYSTEM_ADMIN_ROLES = ['ADMIN', 'SYSTEM_ADMIN'] as const;

export type AuthorizationUser = Pick<UserInfo, 'roles' | 'perms'>;

function normalize(values: string[]): string[] {
  return values.map((value) => value.trim().toUpperCase());
}

export function canManageSystem(user: AuthorizationUser | null | undefined): boolean {
  if (!user) return false;

  const roles = normalize(user.roles);
  const permissions = normalize(user.perms);
  return (
    SYSTEM_ADMIN_ROLES.some((role) => roles.includes(role)) ||
    permissions.includes('*') ||
    permissions.includes('SYSTEM:*') ||
    permissions.includes('SYSTEM:MANAGE')
  );
}
