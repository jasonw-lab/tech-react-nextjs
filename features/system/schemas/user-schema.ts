import { z } from 'zod';

/**
 * ユーザー作成・編集フォームのZodスキーマ
 */
export const userFormSchema = z.object({
  username: z.string().min(1, 'ユーザー名は必須です'),
  nickname: z.string().min(1, 'ニックネームは必須です'),
  deptId: z.number().min(1, '部門は必須です'),
  gender: z.number(),
  mobile: z.string().optional(),
  email: z.string().email('メール形式が正しくありません').optional().or(z.literal('')),
  status: z.number(),
  roleIds: z.array(z.number()).min(1, '役割は必須です'),
});

export type UserFormValues = z.infer<typeof userFormSchema>;
