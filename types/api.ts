/**
 * Backend API共通型定義
 */

import { z } from 'zod';

/**
 * ページネーション結果
 */
export interface PageResult<T> {
  list: T[];
  total: number;
}

/**
 * ページネーションクエリパラメータ
 */
export interface PageQuery {
  pageNum: number;
  pageSize: number;
}

/**
 * Backend API Result wrapper
 */
export interface ApiResult<T> {
  code: string;
  msg: string;
  data: T;
}

/**
 * 認証トークン
 */
export const authTokenSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1).optional(),
  tokenType: z.string().min(1),
  expiresIn: z.number().positive().optional(),
});

export type AuthToken = z.infer<typeof authTokenSchema>;

/**
 * ユーザー情報
 */
export const userInfoSchema = z.object({
  userId: z.number(),
  username: z.string().min(1),
  nickname: z.string().nullable().optional(),
  avatar: z.string().nullable().optional(),
  roles: z.array(z.string()),
  perms: z.array(z.string()),
});

export type UserInfo = z.infer<typeof userInfoSchema>;
