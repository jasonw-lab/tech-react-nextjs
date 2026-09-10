import 'server-only';

import { cache } from 'react';
import { fetchFromBackend } from '@/lib/api/server';
import { userInfoSchema, type UserInfo } from '@/types/api';

/** Deduplicates users/me for nested server layouts within one RSC request. */
export const getCurrentUser = cache(
  async (): Promise<UserInfo> => fetchFromBackend<UserInfo>('users/me', undefined, userInfoSchema)
);
