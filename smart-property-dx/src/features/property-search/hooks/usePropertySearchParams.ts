import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { PriorityRank, PropertySearchParams, PropertyScope, PropertyType, SortBy } from "@/entities/property/model/propertyTypes";

const DEFAULT_SCOPE: PropertyScope = "published";
const DEFAULT_PAGE = 0;
const DEFAULT_SIZE = 50;

export function usePropertySearchParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo<PropertySearchParams>(
    () => ({
      scope: (searchParams.get("scope") as PropertyScope | null) ?? DEFAULT_SCOPE,
      keyword: searchParams.get("keyword") ?? undefined,
      area: searchParams.getAll("area"),
      priceJpyMin: numberParam(searchParams.get("priceMin")),
      priceJpyMax: numberParam(searchParams.get("priceMax")),
      propertyType: searchParams.getAll("propertyType") as PropertyType[],
      priorityRank: searchParams.getAll("priorityRank") as PriorityRank[],
      stationWalkMax: numberParam(searchParams.get("stationWalkMax")),
      page: numberParam(searchParams.get("page")) ?? DEFAULT_PAGE,
      size: numberParam(searchParams.get("size")) ?? DEFAULT_SIZE,
      sortBy: (searchParams.get("sortBy") as SortBy | null) ?? "listedDate",
      orderBy: (searchParams.get("orderBy") as PropertySearchParams["orderBy"] | null) ?? "desc",
      // 類似画像検索用
      referenceAsset: searchParams.get("referenceAsset") ?? undefined,
      embeddingRef: searchParams.get("embeddingRef") ?? undefined,
      topK: numberParam(searchParams.get("topK")),
    }),
    [searchParams],
  );

  function updateParams(next: Partial<PropertySearchParams>) {
    const merged = { ...params, ...next };
    const nextSearchParams = new URLSearchParams();

    nextSearchParams.set("scope", merged.scope);
    if (merged.keyword) nextSearchParams.set("keyword", merged.keyword);
    merged.area?.forEach((area) => nextSearchParams.append("area", area));
    if (merged.priceJpyMin) nextSearchParams.set("priceMin", String(merged.priceJpyMin));
    if (merged.priceJpyMax) nextSearchParams.set("priceMax", String(merged.priceJpyMax));
    merged.propertyType?.forEach((type) => nextSearchParams.append("propertyType", type));
    merged.priorityRank?.forEach((rank) => nextSearchParams.append("priorityRank", rank));
    if (merged.stationWalkMax) nextSearchParams.set("stationWalkMax", String(merged.stationWalkMax));
    nextSearchParams.set("page", String(merged.page));
    nextSearchParams.set("size", String(merged.size));
    if (merged.sortBy) nextSearchParams.set("sortBy", merged.sortBy);
    if (merged.orderBy) nextSearchParams.set("orderBy", merged.orderBy);
    // 類似画像検索用パラメータ
    if (merged.referenceAsset) nextSearchParams.set("referenceAsset", merged.referenceAsset);
    if (merged.embeddingRef) nextSearchParams.set("embeddingRef", merged.embeddingRef);
    if (merged.topK) nextSearchParams.set("topK", String(merged.topK));

    setSearchParams(nextSearchParams);
  }

  // 類似画像検索パラメータをクリアする関数
  function clearImageSearchParams() {
    updateParams({
      referenceAsset: undefined,
      embeddingRef: undefined,
      topK: undefined,
    });
  }

  return { params, updateParams, clearImageSearchParams };
}

function numberParam(value: string | null) {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}
