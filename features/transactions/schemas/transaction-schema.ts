import { z } from 'zod';

const paymentMethodSchema = z.enum(['CARD', 'QR', 'CASH', 'OTHER']);

const transactionDetailSchema = z.object({
  id: z.number(),
  productId: z.number(),
  productName: z.string(),
  quantity: z.number(),
  unitPrice: z.number(),
  subtotal: z.number(),
});

export const transactionSchema = z.object({
  id: z.number(),
  orderNumber: z.string(),
  storeId: z.number(),
  storeName: z.string().optional(),
  totalAmount: z.number(),
  paymentMethod: paymentMethodSchema,
  paymentProvider: z.string().optional(),
  referenceId: z.string().optional(),
  transactionTime: z.string(),
  details: z.array(transactionDetailSchema).optional(),
  createTime: z.string().optional(),
});

const transactionSummarySchema = z.object({
  totalAmount: z.number(),
  totalCount: z.number(),
  byPaymentMethod: z.array(
    z.object({
      method: paymentMethodSchema,
      amount: z.number(),
      count: z.number(),
      ratio: z.number(),
    })
  ),
});

export const transactionPageResultSchema = z.object({
  list: z.array(transactionSchema),
  total: z.number(),
  summary: transactionSummarySchema.optional(),
});
