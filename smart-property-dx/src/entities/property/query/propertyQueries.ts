import { queryOptions } from "@tanstack/react-query";
import {
  fetchAssetPreview,
  fetchPropertyDetail,
  searchProperties,
} from "@/entities/property/api/propertyApi";
import type { PropertyScope, PropertySearchParams } from "@/entities/property/model/propertyTypes";
import { propertyKeys } from "@/entities/property/query/propertyQueryKeys";

export function propertyListQuery(params: PropertySearchParams) {
  return queryOptions({
    queryKey: propertyKeys.list(params),
    queryFn: () => searchProperties(params),
  });
}

export function propertyDetailQuery(
  propertyKey: string,
  scope: Exclude<PropertyScope, "all"> = "published",
) {
  return queryOptions({
    queryKey: propertyKeys.detail(propertyKey, scope),
    queryFn: () => fetchPropertyDetail(propertyKey, scope),
    enabled: Boolean(propertyKey),
  });
}

export function assetPreviewQuery(
  propertyKey: string,
  assetKey: string,
  size: "sm" | "lg" = "sm",
  scope: Exclude<PropertyScope, "all"> = "published",
) {
  return queryOptions({
    queryKey: propertyKeys.assetPreview(propertyKey, assetKey, size, scope),
    queryFn: () => fetchAssetPreview(propertyKey, assetKey, size, scope),
    enabled: Boolean(propertyKey) && Boolean(assetKey),
    staleTime: 10 * 60 * 1000, // 10分
  });
}
