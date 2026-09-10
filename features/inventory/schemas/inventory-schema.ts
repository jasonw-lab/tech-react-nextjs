import { z } from 'zod';

export const inventoryFormSchema = z.object({
  storeId: z.number().min(1, '店舗を選択してください'),
  productId: z.number().min(1, '商品を選択してください'),
  quantity: z
    .number({ invalid_type_error: '初期在庫数は数値で入力してください' })
    .int('初期在庫数は整数で入力してください')
    .min(1, '初期在庫数は1以上で入力してください'),
  lotNumber: z.string().max(50, '50文字以内で入力してください').optional(),
  expiryDate: z.string().optional(),
  note: z.string().max(200, '200文字以内で入力してください').optional(),
});

export type InventoryFormValues = z.infer<typeof inventoryFormSchema>;
