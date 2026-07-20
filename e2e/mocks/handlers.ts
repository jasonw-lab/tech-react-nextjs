import { http, HttpResponse } from 'msw';

const BACKEND_URL = 'http://localhost:8091/api/v1';

/**
 * Mock data
 */
export const mockUsers = {
  admin: {
    userId: 1,
    username: 'admin',
    password: 'password',
    nickname: '管理者',
    avatar: null,
    roles: ['ADMIN'],
    perms: ['*'],
  },
  demo: {
    userId: 2,
    username: 'demo',
    password: 'demo123',
    nickname: 'Demo User',
    avatar: null,
    roles: ['ADMIN'],
    perms: ['*'],
  },
  user: {
    userId: 3,
    username: 'user',
    password: 'password',
    nickname: '一般ユーザー',
    avatar: null,
    roles: ['USER'],
    perms: ['product:read'],
  },
};

export const mockProducts = [
  {
    id: 1,
    productCode: 'PRD-001',
    productName: 'テスト商品1',
    categoryId: 1,
    categoryName: 'カテゴリA',
    unitPrice: 1000,
    description: 'テスト商品1の説明',
    imageUrl: 'https://picsum.photos/seed/prd001/200/200',
    stockQuantity: 173,
    salesCount: 453,
    status: 1,
    createTime: '2026-01-01T00:00:00',
    updateTime: '2026-01-01T00:00:00',
  },
  {
    id: 2,
    productCode: 'PRD-002',
    productName: 'テスト商品2',
    categoryId: 1,
    categoryName: 'カテゴリA',
    unitPrice: 2000,
    description: 'テスト商品2の説明',
    imageUrl: 'https://picsum.photos/seed/prd002/200/200',
    stockQuantity: 136,
    salesCount: 320,
    status: 1,
    createTime: '2026-01-02T00:00:00',
    updateTime: '2026-01-02T00:00:00',
  },
  {
    id: 3,
    productCode: 'PRD-003',
    productName: 'サンプル商品',
    categoryId: 2,
    categoryName: 'カテゴリB',
    unitPrice: 1500,
    description: 'サンプル商品の説明',
    imageUrl: '',
    stockQuantity: 1,
    salesCount: 314,
    status: 0,
    createTime: '2026-01-03T00:00:00',
    updateTime: '2026-01-03T00:00:00',
  },
];

export const mockDashboardStats = {
  productCount: 1234,
  totalSales: 12345678,
  lowStockCount: 12,
  alertCount: 5,
};

export const mockDashboardKpi = {
  sales: {
    value: 107316,
    change: 8.8,
    changeType: 'increase',
  },
  outOfStockSKU: {
    value: 7,
    label: 'SKU',
  },
  activeStores: {
    active: 29,
    total: 30,
  },
  suspendedAlerts: {
    value: 218,
    requiresAction: true,
  },
  systemUptime: {
    value: 99.98,
  },
  newCustomers: {
    value: 1240,
    change: 12.5,
  },
  averageOrderValue: {
    value: 3480,
  },
};

export const mockDashboardSales = {
  '7d': [
    { date: '5/26', sales: 123478, profit: 30869 },
    { date: '5/27', sales: 114248, profit: 28562 },
    { date: '5/28', sales: 80452, profit: 20113 },
    { date: '5/29', sales: 97698, profit: 24424 },
    { date: '5/30', sales: 100106, profit: 25026 },
    { date: '5/31', sales: 83781, profit: 20945 },
    { date: '6/1', sales: 98559, profit: 24639 },
  ],
  '30d': [
    { date: '5/3', sales: 122173, profit: 28099 },
    { date: '5/4', sales: 111097, profit: 25552 },
    { date: '5/5', sales: 70543, profit: 16224 },
    { date: '5/6', sales: 91237, profit: 20984 },
    { date: '5/7', sales: 94127, profit: 21649 },
    { date: '5/8', sales: 74538, profit: 17143 },
    { date: '5/9', sales: 92271, profit: 21222 },
    { date: '5/10', sales: 125928, profit: 28963 },
    { date: '5/11', sales: 95491, profit: 21962 },
    { date: '5/12', sales: 88494, profit: 20353 },
    { date: '5/13', sales: 108236, profit: 24894 },
    { date: '5/14', sales: 75886, profit: 17453 },
    { date: '5/15', sales: 109653, profit: 25220 },
    { date: '5/16', sales: 73296, profit: 16858 },
    { date: '5/17', sales: 95972, profit: 22073 },
    { date: '5/18', sales: 120693, profit: 27759 },
    { date: '5/19', sales: 113096, profit: 26012 },
    { date: '5/20', sales: 89907, profit: 20678 },
    { date: '5/21', sales: 84219, profit: 19370 },
    { date: '5/22', sales: 87974, profit: 20234 },
    { date: '5/23', sales: 107259, profit: 24669 },
    { date: '5/24', sales: 115266, profit: 26511 },
    { date: '5/25', sales: 89832, profit: 20661 },
    { date: '5/26', sales: 85969, profit: 19772 },
    { date: '5/27', sales: 93683, profit: 21547 },
    { date: '5/28', sales: 104992, profit: 24148 },
    { date: '5/29', sales: 101133, profit: 23260 },
    { date: '5/30', sales: 96369, profit: 22164 },
    { date: '5/31', sales: 128427, profit: 29538 },
    { date: '6/1', sales: 107282, profit: 24674 },
  ],
  '1y': [
    { date: '2025/7', sales: 2434781, profit: 535651 },
    { date: '2025/8', sales: 2342481, profit: 515345 },
    { date: '2025/9', sales: 2004526, profit: 440995 },
    { date: '2025/10', sales: 2176982, profit: 478936 },
    { date: '2025/11', sales: 2201060, profit: 484233 },
    { date: '2025/12', sales: 2037818, profit: 448319 },
    { date: '2026/1', sales: 2185595, profit: 480830 },
    { date: '2026/2', sales: 2466069, profit: 542535 },
    { date: '2026/3', sales: 2212432, profit: 486735 },
    { date: '2026/4', sales: 2154123, profit: 473907 },
    { date: '2026/5', sales: 2318637, profit: 510100 },
    { date: '2026/6', sales: 2049052, profit: 450791 },
  ],
};

const dashboardAlertBaseTime = Date.now();

export const mockDashboardAlerts = [
  {
    id: 'dashboard-alert-1',
    type: 'out_of_stock',
    title: '在庫切れ',
    description: '商品の在庫がなくなりました',
    lotNumber: 'LOT-2026-0921-890',
    timestamp: new Date(dashboardAlertBaseTime - 30 * 60000).toISOString(),
    actionLabel: '在庫確認',
    actionLink: '/inventory',
  },
  {
    id: 'dashboard-alert-2',
    type: 'low_stock',
    title: '在庫確認要',
    description: '在庫が少なくなっています',
    lotNumber: 'LOT-2026-0922-650',
    timestamp: new Date(dashboardAlertBaseTime - 2 * 60 * 60000).toISOString(),
    actionLabel: '在庫確認',
    actionLink: '/inventory',
  },
  {
    id: 'dashboard-alert-3',
    type: 'out_of_stock',
    title: '在庫切れ',
    description: '商品の在庫がなくなりました',
    lotNumber: 'LOT-2026-0912-194',
    timestamp: new Date(dashboardAlertBaseTime - 5 * 60 * 60000).toISOString(),
    actionLabel: '在庫確認',
    actionLink: '/inventory',
  },
];

export const mockAlerts = [
  {
    id: 'alert-1',
    type: 'LOW_STOCK',
    category: '在庫異常',
    message: '商品「テスト商品1」の在庫が補充点を下回りました',
    productId: 1,
    productName: 'テスト商品1',
    storeId: 1,
    storeName: '東京本店',
    severity: 'warning',
    priority: 2,
    status: 'unread',
    read: false,
    createdAt: '2026-05-26T10:00:00',
  },
  {
    id: 'alert-2',
    type: 'EXPIRING',
    category: '在庫異常',
    message: '商品「テスト商品2」の賞味期限が近づいています',
    productId: 2,
    productName: 'テスト商品2',
    storeId: 1,
    storeName: '東京本店',
    severity: 'info',
    priority: 3,
    status: 'acknowledged',
    read: true,
    createdAt: '2026-05-25T15:30:00',
  },
];

export const mockAlertMonitoring = {
  networkStability: 94.2,
  incidentStores: [
    { name: '新宿国際通り店', issues: 3 },
    { name: '秋田駅前店', issues: 2 },
    { name: '銀座中央通り店', issues: 1 },
  ],
};

export const mockCategories = [
  {
    id: 1,
    categoryCode: 'CAT-001',
    categoryName: 'カテゴリA',
    description: 'カテゴリAの説明',
    sortOrder: 1,
    status: 1,
    createTime: '2026-01-01T00:00:00',
    updateTime: '2026-01-01T00:00:00',
  },
  {
    id: 2,
    categoryCode: 'CAT-002',
    categoryName: 'カテゴリB',
    description: 'カテゴリBの説明',
    sortOrder: 2,
    status: 1,
    createTime: '2026-01-02T00:00:00',
    updateTime: '2026-01-02T00:00:00',
  },
];

export const mockStores = [
  {
    id: 1,
    storeCode: 'STR-001',
    storeName: '東京本店',
    address: '東京都渋谷区1-1-1',
    phone: '03-1234-5678',
    status: 'ACTIVE',
    openingHours: '09:00-21:00',
    createTime: '2026-01-01T00:00:00',
  },
  {
    id: 2,
    storeCode: 'STR-002',
    storeName: '大阪支店',
    address: '大阪府大阪市北区2-2-2',
    phone: '06-1234-5678',
    status: 'ACTIVE',
    openingHours: '10:00-20:00',
    createTime: '2026-01-15T00:00:00',
  },
];

export const mockDevices = [
  {
    id: 1,
    deviceCode: 'DEV-001',
    deviceName: 'レジ端末1',
    deviceType: 'PAYMENT_TERMINAL',
    storeId: 1,
    storeName: '東京本店',
    status: 'ONLINE',
    lastHeartbeat: '2026-05-29T10:00:00',
  },
  {
    id: 2,
    deviceCode: 'DEV-002',
    deviceName: 'プリンター1',
    deviceType: 'PRINTER',
    storeId: 1,
    storeName: '東京本店',
    status: 'ONLINE',
    lastHeartbeat: '2026-05-29T10:05:00',
  },
];

// 在庫ロット（Backend InventoryPageVO 相当）。ロット単位が正本で、
// 集約（/retail/inventory-summaries）は buildInventorySummaries で導出する（ADR-011 §2）
export interface MockInventoryLot {
  id: number;
  storeId: number;
  storeName: string;
  productId: number;
  productName: string;
  productCode: string;
  lotNumber: string;
  quantity: number;
  minStock: number;
  maxStock: number;
  expiryDate?: string;
  location?: string;
  status: string;
  statusLabel: string;
  statusColor: string;
  hasExpiredLot: boolean;
  daysUntilExpiry: number | null;
  lastCountDate?: string;
  remarks?: string;
  createTime: string;
  updateTime: string;
}

function daysUntilExpiry(expiryDate?: string): number | null {
  if (!expiryDate) return null;
  return Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function createMockInventoryLot(
  lot: Omit<MockInventoryLot, 'hasExpiredLot' | 'daysUntilExpiry'>
): MockInventoryLot {
  const days = daysUntilExpiry(lot.expiryDate);
  return { ...lot, daysUntilExpiry: days, hasExpiredLot: days != null && days < 0 };
}

export const mockInventoryLots: MockInventoryLot[] = [
  createMockInventoryLot({
    id: 101,
    storeId: 1,
    storeName: '東京本店',
    productId: 1,
    productName: 'テスト商品1',
    productCode: 'P001',
    lotNumber: 'LOT-001',
    quantity: 100,
    minStock: 10,
    maxStock: 200,
    expiryDate: '2026-12-31',
    location: 'A-01',
    status: 'NORMAL',
    statusLabel: '正常',
    statusColor: 'green',
    lastCountDate: '2026-05-29',
    createTime: '2026-01-01T00:00:00',
    updateTime: '2026-05-29T08:00:00',
  }),
  createMockInventoryLot({
    id: 102,
    storeId: 1,
    storeName: '東京本店',
    productId: 2,
    productName: 'テスト商品2',
    productCode: 'P002',
    lotNumber: 'LOT-002',
    quantity: 5,
    minStock: 10,
    maxStock: 100,
    expiryDate: '2026-06-25',
    location: 'A-02',
    status: 'LOW_STOCK',
    statusLabel: '在庫切れ',
    statusColor: 'red',
    lastCountDate: '2026-05-29',
    createTime: '2026-01-01T00:00:00',
    updateTime: '2026-05-29T08:30:00',
  }),
];

// 在庫トランザクション（廃棄・入出庫の履歴。廃棄 API が DISPOSAL を追記する）
export interface MockInventoryTransaction {
  id: number;
  inventoryId?: number;
  storeId: number;
  productId: number;
  lotNumber: string;
  txnType: string;
  quantityDelta: number;
  sourceType?: string;
  referenceNo?: string;
  reason?: string;
  note?: string;
  createTime: string;
}

export const mockInventoryTransactions: MockInventoryTransaction[] = [];

interface MockInventorySummaryLot {
  id: number;
  lotNumber: string;
  quantity: number;
  expiryDate?: string;
}

interface MockInventorySummary {
  summaryKey: string;
  storeId: number;
  storeName: string;
  productId: number;
  productCode: string;
  productName: string;
  totalQuantity: number;
  reorderPoint: number;
  upperLimit: number;
  oldestExpiryDate?: string;
  status: string;
  lots: MockInventorySummaryLot[];
  turnoverRate: number | null;
}

// Backend のステータス優先度（集約行の status は最も深刻なロットに合わせる）
const summaryStatusSeverity: Record<string, number> = {
  EXPIRED: 4,
  LOW_STOCK: 3,
  EXPIRY_SOON: 2,
  HIGH_STOCK: 1,
  NORMAL: 0,
};

/**
 * ロット配列から店舗・SKU 集約（GET /retail/inventory-summaries のレスポンス）を導出する。
 * summaryKey は "{storeId}-{productId}"、turnoverRate は計算式未確定のため null（ADR-011 §2）
 */
export function buildInventorySummaries(lots: MockInventoryLot[]): MockInventorySummary[] {
  const groups = new Map<string, MockInventorySummary>();

  for (const lot of lots) {
    const key = `${lot.storeId}-${lot.productId}`;
    let summary = groups.get(key);
    if (!summary) {
      summary = {
        summaryKey: key,
        storeId: lot.storeId,
        storeName: lot.storeName,
        productId: lot.productId,
        productCode: lot.productCode,
        productName: lot.productName,
        totalQuantity: 0,
        reorderPoint: lot.minStock,
        upperLimit: lot.maxStock,
        oldestExpiryDate: lot.expiryDate,
        status: lot.status,
        lots: [],
        turnoverRate: null,
      };
      groups.set(key, summary);
    }
    summary.totalQuantity += lot.quantity;
    summary.lots.push({
      id: lot.id,
      lotNumber: lot.lotNumber,
      quantity: lot.quantity,
      expiryDate: lot.expiryDate,
    });
    if (
      lot.expiryDate &&
      (!summary.oldestExpiryDate || lot.expiryDate < summary.oldestExpiryDate)
    ) {
      summary.oldestExpiryDate = lot.expiryDate;
    }
    if ((summaryStatusSeverity[lot.status] ?? 0) > (summaryStatusSeverity[summary.status] ?? 0)) {
      summary.status = lot.status;
    }
  }

  return Array.from(groups.values());
}

/**
 * GET /retail/inventory-summaries の mock 応答（storeId/productId/productName/status でフィルタ）
 */
export function getInventorySummaries(filters: {
  storeId?: string;
  productId?: string;
  productName?: string;
  status?: string;
}): MockInventorySummary[] {
  const { storeId, productId, productName, status } = filters;
  let summaries = buildInventorySummaries(mockInventoryLots);
  if (storeId) {
    summaries = summaries.filter((s) => String(s.storeId) === storeId);
  }
  if (productId) {
    summaries = summaries.filter((s) => String(s.productId) === productId);
  }
  if (productName) {
    const keyword = productName.toLowerCase();
    summaries = summaries.filter((s) => s.productName.toLowerCase().includes(keyword));
  }
  if (status) {
    summaries = summaries.filter((s) => s.status === status);
  }
  return summaries;
}

export interface MockDiscardResult {
  status: number;
  code: string;
  msg: string;
  data: boolean | null;
}

/**
 * POST /retail/inventories/{lotId}/discard の mock 処理。
 * ロット数量の減算と reason/remarks を保持した DISPOSAL 取引の記録を行う。
 * バリデーション違反・ロット不存在は 400、残量不足は 409。
 */
export function applyInventoryDiscard(
  lotId: number,
  body: { quantity?: unknown; reason?: unknown; remarks?: unknown }
): MockDiscardResult {
  const lot = mockInventoryLots.find((l) => l.id === lotId);
  if (!lot) {
    return { status: 400, code: 'A0400', msg: 'Inventory lot not found', data: null };
  }
  const quantity = typeof body.quantity === 'number' ? body.quantity : Number(body.quantity);
  const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
  if (!Number.isInteger(quantity) || quantity < 1 || !reason || reason.length > 100) {
    return { status: 400, code: 'A0400', msg: 'Invalid discard request', data: null };
  }
  if (quantity > lot.quantity) {
    return { status: 409, code: 'A0409', msg: 'Insufficient lot quantity', data: null };
  }

  lot.quantity -= quantity;
  lot.updateTime = new Date().toISOString();
  const remarks = typeof body.remarks === 'string' && body.remarks ? body.remarks : undefined;
  mockInventoryTransactions.push({
    id: mockInventoryTransactions.length + 1,
    inventoryId: lot.id,
    storeId: lot.storeId,
    productId: lot.productId,
    lotNumber: lot.lotNumber,
    txnType: 'DISPOSAL',
    quantityDelta: -quantity,
    sourceType: 'MANUAL',
    reason,
    note: remarks,
    createTime: new Date().toISOString(),
  });
  return { status: 200, code: '00000', msg: 'success', data: true };
}

export const mockTransactions = [
  {
    id: 1,
    orderNumber: 'TXN-20260529-001',
    storeId: 1,
    storeName: '東京本店',
    totalAmount: 3500,
    paymentMethod: 'CARD',
    paymentProvider: 'Stripe',
    referenceId: 'REF-001',
    status: 'COMPLETED',
    transactionTime: '2026-05-29T09:15:00',
    details: [
      {
        id: 1,
        productId: 1,
        productName: 'テスト商品1',
        quantity: 2,
        unitPrice: 1000,
        subtotal: 2000,
      },
      {
        id: 2,
        productId: 2,
        productName: 'テスト商品2',
        quantity: 1,
        unitPrice: 1500,
        subtotal: 1500,
      },
    ],
  },
  {
    id: 2,
    orderNumber: 'TXN-20260529-002',
    storeId: 1,
    storeName: '東京本店',
    totalAmount: 1200,
    paymentMethod: 'CASH',
    referenceId: 'REF-002',
    status: 'COMPLETED',
    transactionTime: '2026-05-29T09:30:00',
    details: [
      {
        id: 3,
        productId: 1,
        productName: 'テスト商品1',
        quantity: 1,
        unitPrice: 1000,
        subtotal: 1000,
      },
      {
        id: 4,
        productId: 2,
        productName: 'テスト商品2',
        quantity: 1,
        unitPrice: 200,
        subtotal: 200,
      },
    ],
  },
];

// System: Users
export const mockSystemUsers = [
  {
    id: 1,
    username: 'admin',
    nickname: '管理者',
    mobile: '090-1234-5678',
    gender: 1,
    avatar: null,
    email: 'admin@smartretail.pro',
    status: 1,
    deptId: 1,
    deptName: '本社',
    roleIds: [1],
    roleNames: '管理者',
    createTime: '2026-01-01T00:00:00',
  },
  {
    id: 2,
    username: 'user',
    nickname: '一般ユーザー',
    mobile: '090-2345-6789',
    gender: 1,
    avatar: null,
    email: 'user@smartretail.pro',
    status: 1,
    deptId: 2,
    deptName: '営業部',
    roleIds: [2],
    roleNames: '一般',
    createTime: '2026-01-15T00:00:00',
  },
];

// System: Roles
export const mockRoles = [
  {
    id: 1,
    name: '管理者',
    code: 'ADMIN',
    sort: 1,
    status: 1,
    dataScope: 1,
    createTime: '2026-01-01T00:00:00',
  },
  {
    id: 2,
    name: '一般',
    code: 'USER',
    sort: 2,
    status: 1,
    dataScope: 2,
    createTime: '2026-01-01T00:00:00',
  },
];

// System: Departments
export const mockDepts = [
  {
    id: 1,
    name: '本社',
    parentId: 0,
    sort: 1,
    status: 1,
    children: [
      { id: 2, name: '営業部', parentId: 1, sort: 1, status: 1, children: [] },
      { id: 3, name: '開発部', parentId: 1, sort: 2, status: 1, children: [] },
    ],
  },
];

// System: Menus
export const mockMenus = [
  {
    id: 1,
    parentId: 0,
    name: 'ダッシュボード',
    type: 'CATALOG',
    path: '/',
    icon: 'dashboard',
    sort: 1,
    visible: 1,
    children: [],
  },
  {
    id: 2,
    parentId: 0,
    name: '商品管理',
    type: 'CATALOG',
    path: '/products',
    icon: 'product',
    sort: 2,
    visible: 1,
    children: [],
  },
];

// System: Dictionaries
export const mockDicts = [
  {
    id: 1,
    name: 'ステータス',
    code: 'status',
    status: 1,
    remark: '有効/無効ステータス',
  },
  {
    id: 2,
    name: '性別',
    code: 'gender',
    status: 1,
    remark: '性別',
  },
];

// System: Logs
export const mockLogs = [
  {
    id: 1,
    module: '認証',
    content: 'ユーザーログイン',
    requestUri: '/api/v1/auth/login',
    method: 'POST',
    ip: '127.0.0.1',
    executionTime: 150,
    createTime: '2026-05-29T09:00:00',
    operator: 'admin',
  },
  {
    id: 2,
    module: '商品',
    content: '商品一覧取得',
    requestUri: '/api/v1/retail/products/page',
    method: 'GET',
    ip: '127.0.0.1',
    executionTime: 50,
    createTime: '2026-05-29T09:05:00',
    operator: 'admin',
  },
];

/**
 * Helper to wrap response in API format
 */
function apiResponse<T>(data: T) {
  return HttpResponse.json({
    code: '00000',
    msg: 'success',
    data,
  });
}

/**
 * MSW handlers for backend API mocking
 */
export const handlers = [
  // Auth: Login
  http.post(`${BACKEND_URL}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as {
      username: string;
      password: string;
    };
    const user = Object.values(mockUsers).find(
      (u) => u.username === body.username && u.password === body.password
    );

    if (!user) {
      return HttpResponse.json(
        { code: 'A0001', msg: 'Invalid credentials', data: null },
        { status: 401 }
      );
    }

    return apiResponse({
      accessToken: `mock_token_${user.username}_${Date.now()}`,
      refreshToken: `mock_refresh_${user.username}`,
      tokenType: 'Bearer',
      expiresIn: 3600,
    });
  }),

  // Auth: Get current user
  http.get(`${BACKEND_URL}/users/me`, ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer mock_token_')) {
      return HttpResponse.json({ code: 'A0002', msg: 'Unauthorized', data: null }, { status: 401 });
    }

    // Extract username from token
    const match = authHeader.match(/mock_token_(\w+)_/);
    const username = match?.[1] || 'admin';
    const user = mockUsers[username as keyof typeof mockUsers] || mockUsers.admin;

    return apiResponse({
      userId: user.userId,
      username: user.username,
      nickname: user.nickname,
      avatar: user.avatar,
      roles: user.roles,
      perms: user.perms,
    });
  }),

  // Auth: Refresh token
  http.post(`${BACKEND_URL}/auth/refresh`, () => {
    return apiResponse({
      accessToken: `mock_token_admin_${Date.now()}`,
      refreshToken: `mock_refresh_admin`,
      tokenType: 'Bearer',
      expiresIn: 3600,
    });
  }),

  // Dashboard: Stats
  http.get(`${BACKEND_URL}/retail/dashboard/stats`, () => {
    return apiResponse(mockDashboardStats);
  }),

  // Dashboard: KPI
  http.get(`${BACKEND_URL}/retail/dashboard/kpi`, () => {
    return apiResponse(mockDashboardKpi);
  }),

  // Dashboard: Alerts
  http.get(`${BACKEND_URL}/retail/dashboard/alerts`, () => {
    return apiResponse(mockDashboardAlerts);
  }),

  // Dashboard: Sales chart
  http.get(`${BACKEND_URL}/retail/dashboard/sales`, () => {
    return apiResponse(mockDashboardSales);
  }),

  // Products: List with pagination
  http.get(`${BACKEND_URL}/retail/products/page`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;
    const productName = url.searchParams.get('productName') || '';

    let filtered = [...mockProducts];
    if (productName) {
      filtered = filtered.filter((p) =>
        p.productName.toLowerCase().includes(productName.toLowerCase())
      );
    }

    const start = (pageNum - 1) * pageSize;
    const list = filtered.slice(start, start + pageSize);

    return apiResponse({ list, total: filtered.length });
  }),

  // Products: Get by ID
  http.get(`${BACKEND_URL}/retail/products/:id`, ({ params }) => {
    const id = Number(params.id);
    const product = mockProducts.find((p) => p.id === id);
    if (!product) {
      return HttpResponse.json(
        { code: 'B0001', msg: 'Product not found', data: null },
        { status: 404 }
      );
    }
    return apiResponse(product);
  }),

  // Products: Create
  http.post(`${BACKEND_URL}/retail/products`, async ({ request }) => {
    const body = await request.json();
    const newProduct = {
      id: mockProducts.length + 1,
      ...body,
      createTime: new Date().toISOString(),
      updateTime: new Date().toISOString(),
    };
    return apiResponse(newProduct);
  }),

  // Products: Update
  http.put(`${BACKEND_URL}/retail/products/:id`, async ({ params, request }) => {
    const id = Number(params.id);
    const body = await request.json();
    const product = mockProducts.find((p) => p.id === id);
    if (!product) {
      return HttpResponse.json(
        { code: 'B0001', msg: 'Product not found', data: null },
        { status: 404 }
      );
    }
    return apiResponse({
      ...product,
      ...body,
      updateTime: new Date().toISOString(),
    });
  }),

  // Products: Delete
  http.delete(`${BACKEND_URL}/retail/products/:id`, ({ params }) => {
    const id = Number(params.id);
    const product = mockProducts.find((p) => p.id === id);
    if (!product) {
      return HttpResponse.json(
        { code: 'B0001', msg: 'Product not found', data: null },
        { status: 404 }
      );
    }
    return apiResponse(null);
  }),

  // Alerts: List
  http.get(`${BACKEND_URL}/retail/alerts`, () => {
    return apiResponse(mockAlerts);
  }),

  // Alerts: Monitoring summary
  http.get(`${BACKEND_URL}/retail/alerts/monitoring`, () => {
    return apiResponse(mockAlertMonitoring);
  }),

  // Stores: List with pagination
  http.get(`${BACKEND_URL}/retail/stores/page`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;

    const start = (pageNum - 1) * pageSize;
    const list = mockStores.slice(start, start + pageSize);

    return apiResponse({ list, total: mockStores.length });
  }),

  // Stores: List all (for select boxes)
  http.get(`${BACKEND_URL}/retail/stores/list`, () => {
    return apiResponse(mockStores);
  }),

  // Devices: List with pagination
  http.get(`${BACKEND_URL}/retail/devices/page`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;

    const start = (pageNum - 1) * pageSize;
    const list = mockDevices.slice(start, start + pageSize);

    return apiResponse({ list, total: mockDevices.length });
  }),

  // Inventory: Lot list (Backend contract is lot-level array; ADR-011 §2)
  http.get(`${BACKEND_URL}/retail/inventories`, ({ request }) => {
    const url = new URL(request.url);
    const storeId = url.searchParams.get('storeId') || '';
    const productId = url.searchParams.get('productId') || '';
    const productName = url.searchParams.get('productName') || '';

    let filtered = [...mockInventoryLots];
    if (storeId) {
      filtered = filtered.filter((i) => String(i.storeId) === storeId);
    }
    if (productId) {
      filtered = filtered.filter((i) => String(i.productId) === productId);
    }
    if (productName) {
      filtered = filtered.filter((i) =>
        i.productName.toLowerCase().includes(productName.toLowerCase())
      );
    }

    return apiResponse(filtered);
  }),

  // Inventory: Store/SKU summaries (derived from lots, turnoverRate is null)
  http.get(`${BACKEND_URL}/retail/inventory-summaries`, ({ request }) => {
    const url = new URL(request.url);
    const summaries = getInventorySummaries({
      storeId: url.searchParams.get('storeId') || undefined,
      productId: url.searchParams.get('productId') || undefined,
      productName: url.searchParams.get('productName') || undefined,
      status: url.searchParams.get('status') || undefined,
    });
    return apiResponse(summaries);
  }),

  // Inventory: Discard lot quantity (records a DISPOSAL transaction)
  http.post(`${BACKEND_URL}/retail/inventories/:id/discard`, async ({ params, request }) => {
    const result = applyInventoryDiscard(
      Number(params.id),
      (await request.json()) as { quantity?: unknown; reason?: unknown; remarks?: unknown }
    );
    return HttpResponse.json(
      { code: result.code, msg: result.msg, data: result.data },
      { status: result.status }
    );
  }),

  // Inventory: Lot detail by ID
  http.get(`${BACKEND_URL}/retail/inventories/:id`, ({ params }) => {
    const id = Number(params.id);
    const lot = mockInventoryLots.find((i) => i.id === id);
    if (!lot) {
      return HttpResponse.json(
        { code: 'B0001', msg: 'Inventory not found', data: null },
        { status: 404 }
      );
    }
    return apiResponse(lot);
  }),

  // Inventory: Legacy page endpoint (paged lot list)
  http.get(`${BACKEND_URL}/retail/inventory/page`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;

    const start = (pageNum - 1) * pageSize;
    const list = mockInventoryLots.slice(start, start + pageSize);

    return apiResponse({ list, total: mockInventoryLots.length });
  }),

  // Transactions: List with pagination
  http.get(`${BACKEND_URL}/retail/transactions/page`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 20;

    const start = (pageNum - 1) * pageSize;
    const list = mockTransactions.slice(start, start + pageSize);

    return apiResponse({ list, total: mockTransactions.length });
  }),

  // WebSocket ticket
  http.post(`${BACKEND_URL}/ws/ticket`, () => {
    return apiResponse({
      ticket: `mock_ws_ticket_${Date.now()}`,
      expiresIn: 30,
    });
  }),

  // System: Users list
  http.get(`${BACKEND_URL}/users`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;

    const start = (pageNum - 1) * pageSize;
    const list = mockSystemUsers.slice(start, start + pageSize);

    return apiResponse({ list, total: mockSystemUsers.length });
  }),

  // System: Users page (alias)
  http.get(`${BACKEND_URL}/users/page`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;

    const start = (pageNum - 1) * pageSize;
    const list = mockSystemUsers.slice(start, start + pageSize);

    return apiResponse({ list, total: mockSystemUsers.length });
  }),

  // System: Roles list
  http.get(`${BACKEND_URL}/roles`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;

    const start = (pageNum - 1) * pageSize;
    const list = mockRoles.slice(start, start + pageSize);

    return apiResponse({ list, total: mockRoles.length });
  }),

  // System: Roles page (alias)
  http.get(`${BACKEND_URL}/roles/page`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;

    const start = (pageNum - 1) * pageSize;
    const list = mockRoles.slice(start, start + pageSize);

    return apiResponse({ list, total: mockRoles.length });
  }),

  // System: Departments
  http.get(`${BACKEND_URL}/depts`, () => {
    return apiResponse(mockDepts);
  }),

  // System: Menus
  http.get(`${BACKEND_URL}/menus`, () => {
    return apiResponse(mockMenus);
  }),

  // System: Menu options
  http.get(`${BACKEND_URL}/menus/options`, () => {
    return apiResponse(mockMenus);
  }),

  // System: Dictionaries
  http.get(`${BACKEND_URL}/dicts`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;

    const start = (pageNum - 1) * pageSize;
    const list = mockDicts.slice(start, start + pageSize);

    return apiResponse({ list, total: mockDicts.length });
  }),

  // System: Dictionaries page (alias)
  http.get(`${BACKEND_URL}/dicts/page`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;

    const start = (pageNum - 1) * pageSize;
    const list = mockDicts.slice(start, start + pageSize);

    return apiResponse({ list, total: mockDicts.length });
  }),

  // System: Logs
  http.get(`${BACKEND_URL}/logs`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;

    const start = (pageNum - 1) * pageSize;
    const list = mockLogs.slice(start, start + pageSize);

    return apiResponse({ list, total: mockLogs.length });
  }),

  // System: Logs page (alias)
  http.get(`${BACKEND_URL}/logs/page`, ({ request }) => {
    const url = new URL(request.url);
    const pageNum = Number(url.searchParams.get('pageNum')) || 1;
    const pageSize = Number(url.searchParams.get('pageSize')) || 10;

    const start = (pageNum - 1) * pageSize;
    const list = mockLogs.slice(start, start + pageSize);

    return apiResponse({ list, total: mockLogs.length });
  }),

  // Captcha
  http.get(`${BACKEND_URL}/auth/captcha`, () => {
    return apiResponse({
      captchaId: `mock_captcha_${Date.now()}`,
      captchaBase64:
        'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iNDAiPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iNDAiIGZpbGw9IiNmMGYwZjAiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSIgZm9udC1zaXplPSIyMCIgZmlsbD0iIzMzMyI+QTFCMjwvdGV4dD48L3N2Zz4=',
    });
  }),
];
