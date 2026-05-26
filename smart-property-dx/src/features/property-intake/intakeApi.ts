import axios, { type AxiosProgressEvent } from "axios";
import { useAuthStore } from "@/features/auth/authStore";
import type {
  PropertyMetaForm,
  PhotoFile,
  DocumentFile,
  PropertyCreateResponse,
  KeptAsset,
  KeptDoc,
} from "./types";

interface SubmitPropertyParams {
  meta: PropertyMetaForm;
  photos: PhotoFile[];
  documents: DocumentFile[];
  // 修正再提出用
  resubmitPropertyKey?: string | null;
  resubmitVersion?: number | null;
  keptAssets?: KeptAsset[];
  keptDocs?: KeptDoc[];
  // 進捗コールバック
  onProgress?: (percent: number) => void;
}

export async function submitProperty(
  params: SubmitPropertyParams,
): Promise<PropertyCreateResponse> {
  const {
    meta,
    photos,
    documents,
    resubmitPropertyKey,
    resubmitVersion,
    keptAssets = [],
    keptDocs = [],
    onProgress,
  } = params;

  const token = useAuthStore.getState().token;

  const formData = new FormData();

  // メタデータをJSON形式で追加
  const metaJson = {
    area: meta.area,
    propertyType: meta.propertyType,
    priceJpy: meta.price,
    layout: meta.layout,
    exclusiveArea: meta.exclusiveArea || null,
    landArea: meta.landArea || null,
    walkingMinutes: meta.walkingMinutes || null,
    builtYearMonth: meta.builtYearMonth || null,
    listedYear: meta.listedYear,
    address: meta.address,
  };
  formData.append("metadata", JSON.stringify(metaJson));

  // 写真を追加
  photos.forEach((photo) => {
    formData.append("photos", photo.file);
    formData.append("photoFlags", photo.flag);
  });

  // 文書を追加
  documents.forEach((doc) => {
    formData.append("docs", doc.file);
    formData.append("docTypes", doc.docType);
  });

  // 修正再提出の場合、保持するアセット/文書を追加
  if (keptAssets.length > 0) {
    keptAssets.forEach((asset) => {
      formData.append("keepAssets", asset.assetKey);
    });
  }
  if (keptDocs.length > 0) {
    keptDocs.forEach((doc) => {
      formData.append("keepDocs", doc.docKey);
    });
  }

  // ヘッダー構築
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // CSRF token（Cookieから取得を想定）
  const csrfToken = getCsrfToken();
  if (csrfToken) {
    headers["X-CSRF-Token"] = csrfToken;
  }

  // 修正再提出用ヘッダー
  if (resubmitPropertyKey && resubmitVersion) {
    headers["X-Resubmit-Of"] = resubmitPropertyKey;
    headers["If-Match"] = String(resubmitVersion);
  }

  const response = await axios.post<PropertyCreateResponse>(
    "/api/v1/properties",
    formData,
    {
      headers,
      withCredentials: true,
      onUploadProgress: (progressEvent: AxiosProgressEvent) => {
        if (progressEvent.total && onProgress) {
          const percent = Math.round(
            (progressEvent.loaded / progressEvent.total) * 100,
          );
          onProgress(percent);
        }
      },
    },
  );

  return response.data;
}

function getCsrfToken(): string | null {
  // Cookie からCSRFトークンを取得
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}
