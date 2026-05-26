import type { PropertyScope, PropertySearchParams } from "@/entities/property/model/propertyTypes";

export const propertyKeys = {
  all: ["properties"] as const,
  lists: () => [...propertyKeys.all, "list"] as const,
  list: (params: PropertySearchParams) => [...propertyKeys.lists(), params] as const,
  details: () => [...propertyKeys.all, "detail"] as const,
  detail: (propertyKey: string, scope?: Exclude<PropertyScope, "all">) =>
    [...propertyKeys.details(), propertyKey, scope ?? "published"] as const,
  assetPreviews: () => [...propertyKeys.all, "assetPreview"] as const,
  assetPreview: (
    propertyKey: string,
    assetKey: string,
    size: "sm" | "lg",
    scope: Exclude<PropertyScope, "all">,
  ) => [...propertyKeys.assetPreviews(), propertyKey, assetKey, size, scope] as const,
};
