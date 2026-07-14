import { z } from 'zod';

export const noticeFormSchema = z.object({
  title: z.string().min(1, 'タイトルは必須です'),
  content: z.string().optional(),
  type: z.number(),
  level: z.string(),
  targetType: z.number(),
  targetUserIds: z.string().optional(),
});

export type NoticeFormValues = z.infer<typeof noticeFormSchema>;
