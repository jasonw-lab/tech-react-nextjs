import {
  InventoryStatus,
  StockHistoryType,
  type Inventory,
  type InventoryLot,
  type InventoryPageItem,
  type InventoryPageResult,
  type InventoryStatusType,
  type InventorySummaryVO,
  type InventoryTransaction,
  type StockHistory,
  type StockHistoryTypeType,
} from '../types/inventory';

const backendToFrontendStatus: Record<string, InventoryStatusType> = {
  EXPIRED: InventoryStatus.EXPIRED,
  EXPIRY_SOON: InventoryStatus.EXPIRING,
  LOW_STOCK: InventoryStatus.OUT_OF_STOCK,
  HIGH_STOCK: InventoryStatus.OVERSTOCK,
  NORMAL: InventoryStatus.NORMAL,
};

export function mapBackendStatus(status: string): InventoryStatusType {
  return backendToFrontendStatus[status] || InventoryStatus.NORMAL;
}

function createLot(item: InventoryPageItem): InventoryLot {
  return {
    id: item.id,
    lotNumber: item.lotNumber,
    quantity: item.quantity,
    expiryDate: item.expiryDate,
  };
}

/**
 * inventory-summaries レスポンス（店舗・SKU集約）を一覧表示用の Inventory へ変換する
 */
export function mapSummaryToInventory(summary: InventorySummaryVO): Inventory {
  return {
    summaryKey: summary.summaryKey,
    storeId: summary.storeId,
    storeName: summary.storeName,
    productId: summary.productId,
    productCode: summary.productCode,
    productName: summary.productName,
    totalQuantity: summary.totalQuantity,
    reorderPoint: summary.reorderPoint,
    upperLimit: summary.upperLimit,
    oldestExpiryDate: summary.oldestExpiryDate,
    status: mapBackendStatus(summary.status),
    lots: summary.lots,
    turnoverRate: summary.turnoverRate,
  };
}

/**
 * inventory-summaries の全件配列をクライアント側でページングする
 * （Backend は当面ページングなしの全件配列を返す。ADR-011 §2）
 */
export function mapSummariesToPage(
  summaries: InventorySummaryVO[],
  pageNum: number,
  pageSize: number
): InventoryPageResult {
  const list = (summaries || []).map(mapSummaryToInventory);
  const start = (pageNum - 1) * pageSize;
  return { list: list.slice(start, start + pageSize), total: list.length };
}

/**
 * ロット詳細（GET /retail/inventories/{id}）を集約表示用の Inventory へ変換する
 */
export function mapInventoryItemToAggregate(item: InventoryPageItem): Inventory {
  return {
    summaryKey: `${item.storeId}-${item.productId}`,
    storeId: item.storeId,
    storeName: item.storeName,
    productId: item.productId,
    productCode: item.productCode,
    productName: item.productName,
    totalQuantity: item.quantity,
    reorderPoint: item.minStock,
    upperLimit: item.maxStock,
    oldestExpiryDate: item.expiryDate,
    status: mapBackendStatus(item.status),
    lots: [createLot(item)],
    turnoverRate: item.turnoverRate ?? null,
    createTime: item.createTime,
    updateTime: item.updateTime,
  };
}

export function mapTransactionToHistory(transaction: InventoryTransaction): StockHistory {
  let type: StockHistoryTypeType;

  switch (transaction.txnType) {
    case 'INBOUND':
    case 'TRANSFER_IN':
      type = StockHistoryType.IN;
      break;
    case 'DISPOSAL':
      type = StockHistoryType.DISPOSE;
      break;
    case 'SALE':
      type = StockHistoryType.SALE;
      break;
    case 'TRANSFER_OUT':
      type = StockHistoryType.OUT;
      break;
    case 'ADJUSTMENT':
      type = transaction.quantityDelta >= 0 ? StockHistoryType.IN : StockHistoryType.OUT;
      break;
    default:
      type = transaction.quantityDelta >= 0 ? StockHistoryType.IN : StockHistoryType.OUT;
  }

  return {
    id: transaction.id,
    type,
    quantity: Math.abs(transaction.quantityDelta),
    lotNumber: transaction.lotNumber,
    note: transaction.note || transaction.referenceNo,
    createdAt: transaction.createTime || '',
  };
}
