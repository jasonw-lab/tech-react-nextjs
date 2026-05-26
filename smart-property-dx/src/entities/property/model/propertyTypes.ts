export type PropertyScope = "published" | "draft" | "all";

export type PropertyType = "mansion" | "house" | "office" | "retail" | "land";
export type PriorityRank = "S" | "A" | "B" | "C";
export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";
export type SortBy = "listedDate" | "priorityRank" | "priceJpy" | "area" | "stationWalkMin";

export type PropertySearchParams = {
  scope: PropertyScope;
  keyword?: string;
  area?: string[];
  priceJpyMin?: number;
  priceJpyMax?: number;
  propertyType?: PropertyType[];
  priorityRank?: PriorityRank[];
  stationWalkMax?: number;
  page: number;
  size: number;
  sortBy?: SortBy;
  orderBy?: "asc" | "desc";
  // 類似画像検索用
  referenceAsset?: string;
  embeddingRef?: string;
  topK?: number;
};

export type PropertySummary = {
  propertyKey: string;
  scope: Exclude<PropertyScope, "all">;
  version?: number;
  title?: string;
  area: string;
  address?: string;
  propertyType: string;
  priceJpy?: number;
  stationWalkMin?: number;
  priorityRank?: "S" | "A" | "B" | "C";
  thumbnailUrl?: string;
  // API response fields
  listedDate?: string;
  registeredAt?: string;
  previewSm?: string;
  previewLg?: string;
  similarity?: number;
  highlight?: {
    note?: string;
    [key: string]: string | undefined;
  };
  registrant?: {
    userId: string;
    displayName: string;
  };
  review?: {
    status: ReviewStatus;
    priorityRank: PriorityRank | null;
    comment: string | null;
    reviewerId: string | null;
    reviewerName: string | null;
    reviewedAt: string | null;
  };
  draftSuggested?: boolean;
  isFavorite?: boolean;
};

// Embedding APIレスポンス
export type EmbeddingFlag = "main" | "sub" | "layout";

export type EmbeddingResponse = {
  embeddingRef: string;
  flag: EmbeddingFlag;
  dimension: number;
  featureModel: string;
  featureVersion: string;
  expiresAt: string;
};

// LST-LST-01 レスポンス型定義
export type PropertyRegistrant = {
  userId: string;
  displayName: string;
};

export type PropertyMeta = {
  area: string;
  address: string;
  propertyType: string;
  priceJpy: number;
  layout: string;
  areaSqm: number;
  stationWalkMin: number | null;
  builtYearMonth: string;
  listedDate: string;
  priorityRank: PriorityRank | null;
};

export type PropertyAsset = {
  assetKey: string;
  flag: "main" | "sub" | "layout";
  mimeType: string;
  sizeBytes: number;
};

export type DocType = "introduction" | "summary" | "important" | "contract" | "valuation";

export type PropertyDocument = {
  docKey: string;
  docType: DocType;
  fileName: string;
  sizeBytes: number;
};

export type PropertyReview = {
  status: ReviewStatus;
  priorityRank: PriorityRank | null;
  comment: string | null;
  reviewerId: string | null;
  reviewerName: string | null;
  reviewedAt: string | null;
};

export type PropertyAuditSummary = {
  totalEntries: number;
};

export type PropertyPermissions = {
  canViewReviewMemo: boolean;
  canEditReviewMemo: boolean;
  canViewSensitiveDocs: boolean;
  canDownloadRaw: boolean;
  canDeleteDraft: boolean;
  canResubmit: boolean;
};

export type PropertyDetail = {
  propertyKey: string;
  scope: Exclude<PropertyScope, "all">;
  version: number;
  registeredAt: string;
  updatedAt: string;
  registrant: PropertyRegistrant;
  meta: PropertyMeta;
  assets: PropertyAsset[];
  documents: PropertyDocument[];
  review: PropertyReview | null;
  auditSummary: PropertyAuditSummary;
  permissions: PropertyPermissions;
  isFavorite?: boolean;
};

// サムネイル署名URL取得レスポンス
export type AssetPreviewResponse = {
  url: string;
  expiresAt: string;
  mimeType: string;
  sizeBytes: number;
};

// LST-SIM-01 類似物件検索レスポンス（v2.0.0）
export type SimilarSearchOriginType = "property" | "image" | "demo";

export type SimilarSearchReference = {
  type: SimilarSearchOriginType;
  propertyKey: string | null;
  imageId: string | null;
  demoRef: string | null;
  thumbnailUrl: string | null;
  title: string;
  area: string | null;
};

export type SimilarSearchResponse = {
  reference: SimilarSearchReference;
  total: number;
  list: PropertySummary[];
};

// 類似検索リクエストパラメータ（v2.0.0）
export type SimilarSearchParams = {
  propertyId?: string;
  imageId?: string;
  demoRef?: string;
  limit?: number;
  minScore?: number;
  excludeSameProperty?: boolean;
};

// DEMO画像情報
export type DemoImage = {
  demoRef: string;
  thumbnailUrl: string;
  title: string;
  description?: string;
};
