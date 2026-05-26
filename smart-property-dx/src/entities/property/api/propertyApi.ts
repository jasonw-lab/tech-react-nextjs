import { useAuthStore } from "@/features/auth/authStore";
import { httpClient, type PageResult } from "@/shared/api/httpClient";
import type {
  AssetPreviewResponse,
  EmbeddingFlag,
  EmbeddingResponse,
  PropertyDetail,
  PropertyScope,
  PropertySearchParams,
  PropertySummary,
  SimilarSearchResponse,
} from "@/entities/property/model/propertyTypes";

function authToken() {
  return useAuthStore.getState().token;
}

export async function searchProperties(params: PropertySearchParams) {
  return httpClient<PageResult<PropertySummary>>("/properties/search", {
    method: "POST",
    token: authToken(),
    body: JSON.stringify({
      scope: params.scope,
      keyword: params.keyword || undefined,
      searchItems: {
        area: params.area?.length ? params.area : undefined,
        priceJpyMin: params.priceJpyMin,
        priceJpyMax: params.priceJpyMax,
        propertyType: params.propertyType?.length ? params.propertyType : undefined,
        priorityRank: params.priorityRank?.length ? params.priorityRank : undefined,
        stationWalkMax: params.stationWalkMax,
      },
      sortBy: params.sortBy,
      orderBy: params.orderBy,
      page: params.page,
      size: params.size,
      // 類似画像検索用パラメータ（排他）
      referenceAsset: params.referenceAsset || undefined,
      embeddingRef: params.embeddingRef || undefined,
      topK: params.topK || undefined,
    }),
  });
}

// LST-EMB-01: 画像Embedding生成API
export async function createEmbedding(file: File, flag: EmbeddingFlag) {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("flag", flag);

  return httpClient<EmbeddingResponse>("/properties/embeddings", {
    method: "POST",
    token: authToken(),
    body: formData,
  });
}

export async function fetchPropertyDetail(
  propertyId: string,
  scope: Exclude<PropertyScope, "all"> = "published",
) {
  return httpClient<PropertyDetail>(`/properties/${propertyId}?scope=${scope}`, {
    method: "GET",
    token: authToken(),
  });
}

export async function fetchAssetPreview(
  propertyId: string,
  assetKey: string,
  size: "sm" | "lg" = "sm",
  scope: Exclude<PropertyScope, "all"> = "published",
) {
  const sizeSegment = size === "lg" ? "large" : "small";
  return httpClient<AssetPreviewResponse>(
    `/properties/${propertyId}/assets/thumbnail/${sizeSegment}?assetKey=${assetKey}&scope=${scope}`,
    {
      method: "GET",
      token: authToken(),
    },
  );
}

export async function fetchDocumentPreview(
  propertyId: string,
  docKey: string,
  size: "sm" | "lg" = "sm",
  scope: Exclude<PropertyScope, "all"> = "published",
) {
  const sizeSegment = size === "lg" ? "large" : "small";
  return httpClient<AssetPreviewResponse>(
    `/properties/${propertyId}/assets/thumbnail/${sizeSegment}?docKey=${docKey}&scope=${scope}`,
    {
      method: "GET",
      token: authToken(),
    },
  );
}

export async function fetchAssetRaw(
  propertyId: string,
  assetKey: string,
  scope: Exclude<PropertyScope, "all"> = "published",
) {
  return httpClient<AssetPreviewResponse>(
    `/properties/${propertyId}/assets/original?assetKey=${assetKey}&scope=${scope}`,
    {
      method: "GET",
      token: authToken(),
    },
  );
}

export async function discardProperty(propertyId: string, reason: string) {
  return httpClient<void>(`/properties/${propertyId}/discard`, {
    method: "POST",
    token: authToken(),
    body: JSON.stringify({ reason }),
  });
}

// LST-SIM-01: 類似物件検索API（統一エンドポイント v2.0.0）
export async function fetchSimilarProperties(
  params: {
    propertyId?: string;
    imageId?: string;
    demoRef?: string;
    limit?: number;
    minScore?: number;
    excludeSameProperty?: boolean;
  },
) {
  const searchParams = new URLSearchParams();

  if (params.propertyId) searchParams.set("propertyId", params.propertyId);
  if (params.imageId) searchParams.set("imageId", params.imageId);
  if (params.demoRef) searchParams.set("demoRef", params.demoRef);
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.minScore !== undefined) searchParams.set("minScore", String(params.minScore));
  if (params.excludeSameProperty !== undefined) {
    searchParams.set("excludeSameProperty", String(params.excludeSameProperty));
  }

  return httpClient<SimilarSearchResponse>(
    `/properties/similar?${searchParams.toString()}`,
    {
      method: "GET",
      token: authToken(),
    },
  );
}

// LST-SIM-01: ���似物件検索API（旧エンドポイント、後方互換）
export async function fetchSimilarPropertiesLegacy(
  propertyKey: string,
  topK: number = 20,
  minScore: number = 0.0,
) {
  const params = new URLSearchParams({
    topK: String(topK),
    minScore: String(minScore),
  });
  return httpClient<SimilarSearchResponse>(
    `/properties/${propertyKey}/similar?${params.toString()}`,
    {
      method: "GET",
      token: authToken(),
    },
  );
}
