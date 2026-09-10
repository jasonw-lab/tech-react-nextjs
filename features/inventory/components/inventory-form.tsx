'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from '@/i18n/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TESTIDS } from '@/lib/testing/testids';
import { useStoreOptions } from '@/features/stores/hooks/use-stores';
import { useProductOptions } from '@/features/products/hooks/use-products';
import { useReplenish } from '../hooks/use-inventory';
import { inventoryFormSchema, type InventoryFormValues } from '../schemas/inventory-schema';

export function InventoryForm() {
  const router = useRouter();
  const replenish = useReplenish();
  const { data: stores = [] } = useStoreOptions();
  const { data: products = [] } = useProductOptions();

  const form = useForm<InventoryFormValues>({
    resolver: zodResolver(inventoryFormSchema),
    defaultValues: {
      storeId: 0,
      productId: 0,
      quantity: 0,
      lotNumber: '',
      expiryDate: '',
      note: '',
    },
  });

  const onSubmit = async (values: InventoryFormValues) => {
    try {
      await replenish.mutateAsync({
        storeId: values.storeId,
        productId: values.productId,
        quantity: values.quantity,
        lotNumber: values.lotNumber || undefined,
        expiryDate: values.expiryDate || undefined,
        note: values.note || undefined,
      });
      toast.success('在庫を登録しました');
      router.push('/inventory');
    } catch {
      toast.error('登録に失敗しました');
    }
  };

  const isPending = replenish.isPending;

  return (
    <form
      data-testid={TESTIDS.INVENTORY_FORM}
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>
            店舗 <span className="text-destructive">*</span>
          </Label>
          <Select
            value={form.watch('storeId') ? String(form.watch('storeId')) : ''}
            onValueChange={(v) => form.setValue('storeId', parseInt(v, 10))}
            disabled={isPending}
          >
            <SelectTrigger data-testid={TESTIDS.INVENTORY_FORM_STORE}>
              <SelectValue placeholder="店舗を選択" />
            </SelectTrigger>
            <SelectContent>
              {stores.map((store) => (
                <SelectItem key={store.id} value={String(store.id)}>
                  {store.storeName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.formState.errors.storeId && (
            <p className="text-sm text-destructive">{form.formState.errors.storeId.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label>
            商品 <span className="text-destructive">*</span>
          </Label>
          <Select
            value={form.watch('productId') ? String(form.watch('productId')) : ''}
            onValueChange={(v) => form.setValue('productId', parseInt(v, 10))}
            disabled={isPending}
          >
            <SelectTrigger data-testid={TESTIDS.INVENTORY_FORM_PRODUCT}>
              <SelectValue placeholder="商品を選択" />
            </SelectTrigger>
            <SelectContent>
              {products.map((product) => (
                <SelectItem key={product.id} value={String(product.id)}>
                  {product.productName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.formState.errors.productId && (
            <p className="text-sm text-destructive">{form.formState.errors.productId.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="quantity">
            初期在庫数 <span className="text-destructive">*</span>
          </Label>
          <Input
            id="quantity"
            data-testid={TESTIDS.INVENTORY_FORM_QUANTITY}
            type="number"
            disabled={isPending}
            {...form.register('quantity', { valueAsNumber: true })}
            placeholder="50"
          />
          {form.formState.errors.quantity && (
            <p className="text-sm text-destructive">{form.formState.errors.quantity.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="lotNumber">ロット番号</Label>
          <Input
            id="lotNumber"
            data-testid={TESTIDS.INVENTORY_FORM_LOT}
            disabled={isPending}
            {...form.register('lotNumber')}
            placeholder="LOT-2026-0128"
          />
          {form.formState.errors.lotNumber && (
            <p className="text-sm text-destructive">{form.formState.errors.lotNumber.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="expiryDate">賞味期限</Label>
        <Input
          id="expiryDate"
          data-testid={TESTIDS.INVENTORY_FORM_EXPIRY}
          type="date"
          disabled={isPending}
          {...form.register('expiryDate')}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="note">備考</Label>
        <Textarea
          id="note"
          data-testid={TESTIDS.INVENTORY_FORM_NOTE}
          disabled={isPending}
          {...form.register('note')}
          placeholder="新規導入に伴う初期在庫"
          rows={2}
        />
        {form.formState.errors.note && (
          <p className="text-sm text-destructive">{form.formState.errors.note.message}</p>
        )}
      </div>

      <div className="flex gap-4">
        <Button data-testid={TESTIDS.INVENTORY_FORM_SUBMIT} type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          登録
        </Button>
        <Button
          data-testid={TESTIDS.INVENTORY_FORM_CANCEL}
          type="button"
          variant="outline"
          onClick={() => router.push('/inventory')}
          disabled={isPending}
        >
          キャンセル
        </Button>
      </div>
    </form>
  );
}
