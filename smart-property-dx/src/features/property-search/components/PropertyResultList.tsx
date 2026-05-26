import {
  ChevronLeft,
  ChevronRight,
  Grid2X2,
  Image,
  List,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/entities/property/components/PropertyCard";
import type {
  PropertySummary,
  SortBy,
} from "@/entities/property/model/propertyTypes";
import { EmptyState } from "@/shared/components/EmptyState";
import { ErrorState } from "@/shared/components/ErrorState";
import { LoadingState } from "@/shared/components/LoadingState";
import { areaLabels, formatPrice, typeLabels } from "@/shared/lib/propertyPresentation";

type ViewMode = "grid" | "table";

type PropertyResultListProps = {
  properties: PropertySummary[];
  total: number;
  isLoading: boolean;
  errorMessage?: string;
  page?: number;
  size?: number;
  sortBy?: SortBy;
  orderBy?: "asc" | "desc";
  topK?: number;
  isImageSearch?: boolean;
  onPageChange?: (page: number) => void;
  onSizeChange?: (size: number) => void;
  onSortChange?: (sortBy: SortBy, orderBy: "asc" | "desc") => void;
};

const sortOptions: Array<{ label: string; sortBy: SortBy; orderBy: "asc" | "desc" }> = [
  { label: "掲載日 (新)", sortBy: "listedDate", orderBy: "desc" },
  { label: "掲載日 (古)", sortBy: "listedDate", orderBy: "asc" },
  { label: "価格 (高)", sortBy: "priceJpy", orderBy: "desc" },
  { label: "価格 (安)", sortBy: "priceJpy", orderBy: "asc" },
  { label: "優先ランク", sortBy: "priorityRank", orderBy: "desc" },
  { label: "駅徒歩 (近)", sortBy: "stationWalkMin", orderBy: "asc" },
];

const pageSizeOptions = [20, 50, 100, 200];

export function PropertyResultList({
  properties,
  total,
  isLoading,
  errorMessage,
  page = 0,
  size = 50,
  sortBy = "listedDate",
  orderBy = "desc",
  topK,
  isImageSearch = false,
  onPageChange,
  onSizeChange,
  onSortChange,
}: PropertyResultListProps) {
  const { t, i18n } = useTranslation();
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  // 類似検索時はtopKを超えるページングを抑止
  const effectiveTotal = useMemo(() => {
    if (isImageSearch && topK) {
      return Math.min(total, topK);
    }
    return total;
  }, [total, topK, isImageSearch]);

  const totalPages = Math.ceil(effectiveTotal / size);
  const hasPrevPage = page > 0;
  const hasNextPage = page < totalPages - 1;

  const currentSortLabel =
    sortOptions.find((opt) => opt.sortBy === sortBy && opt.orderBy === orderBy)
      ?.label ?? "並び替え";

  function handleSortSelect(opt: (typeof sortOptions)[0]) {
    setShowSortDropdown(false);
    onSortChange?.(opt.sortBy, opt.orderBy);
  }

  // 類似検索時のページサイズオプション（topKを超えないように）
  const availablePageSizes = useMemo(() => {
    if (isImageSearch && topK) {
      return pageSizeOptions.filter((s) => s <= topK);
    }
    return pageSizeOptions;
  }, [isImageSearch, topK]);

  return (
    <div className="min-w-0" data-testid="property-result-list">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1
            className="text-xl font-semibold text-[#0b1c30]"
            data-testid="search-results-count"
          >
            {t("search.results", {
              count: effectiveTotal.toLocaleString(
                i18n.resolvedLanguage === "en" ? "en-US" : "ja-JP"
              ),
            })}
          </h1>
          <p className="text-xs text-[#45464d]">
            {isImageSearch
              ? "類似度ベースのランキング"
              : t("search.rankingDescription")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isImageSearch && (
            <span className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              <Image className="h-3 w-3" />
              類似度ベース
            </span>
          )}
          <div className="relative">
            <Button
              variant="outline"
              className="h-9 rounded-md border-gray-200 text-xs"
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              data-testid="sort-button"
            >
              <SlidersHorizontal className="mr-1 h-4 w-4" aria-hidden="true" />
              {currentSortLabel}
            </Button>
            {showSortDropdown && (
              <div className="absolute right-0 top-10 z-10 w-40 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
                {sortOptions.map((opt) => (
                  <button
                    key={`${opt.sortBy}-${opt.orderBy}`}
                    type="button"
                    className={`w-full px-3 py-2 text-left text-xs hover:bg-gray-100 ${
                      opt.sortBy === sortBy && opt.orderBy === orderBy
                        ? "bg-gray-50 font-medium"
                        : ""
                    }`}
                    onClick={() => handleSortSelect(opt)}
                    data-testid={`sort-option-${opt.sortBy}-${opt.orderBy}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button
            variant="outline"
            size="icon"
            className={`h-9 w-9 rounded-sm border-gray-200 ${
              viewMode === "grid" ? "bg-gray-100" : ""
            }`}
            aria-label={t("common.gridView")}
            onClick={() => setViewMode("grid")}
            data-testid="view-mode-grid"
          >
            <Grid2X2 className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className={`h-9 w-9 rounded-sm border-gray-200 ${
              viewMode === "table" ? "bg-gray-100" : ""
            }`}
            aria-label="テーブル表示"
            onClick={() => setViewMode("table")}
            data-testid="view-mode-table"
          >
            <List className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <LoadingState label={t("search.loading")} testId="property-search-loading" />
      ) : null}
      {errorMessage ? (
        <ErrorState message={errorMessage} testId="property-search-error" />
      ) : null}
      {!isLoading && !errorMessage && properties.length === 0 ? (
        <EmptyState
          title={t("search.emptyTitle")}
          description={t("search.emptyDescription")}
          testId="property-search-empty"
        />
      ) : null}
      {!isLoading && !errorMessage && properties.length > 0 ? (
        <>
          {viewMode === "grid" ? (
            <div
              className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-2"
              data-testid="property-grid"
            >
              {properties.map((property) => (
                <PropertyCardEnhanced
                  key={property.propertyKey}
                  property={property}
                  showSimilarity={isImageSearch}
                />
              ))}
            </div>
          ) : (
            <PropertyTable
              properties={properties}
              showSimilarity={isImageSearch}
            />
          )}

          {totalPages > 1 && (
            <div
              className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4"
              data-testid="pagination"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">表示件数:</span>
                <select
                  value={size}
                  onChange={(e) => onSizeChange?.(Number(e.target.value))}
                  className="h-8 rounded-md border border-gray-200 px-2 text-xs"
                  data-testid="page-size-select"
                >
                  {availablePageSizes.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}件
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!hasPrevPage}
                  onClick={() => onPageChange?.(page - 1)}
                  className="h-8"
                  data-testid="pagination-prev"
                >
                  <ChevronLeft className="h-4 w-4" />
                  前へ
                </Button>
                <span className="text-sm text-gray-600" data-testid="pagination-info">
                  {page + 1} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!hasNextPage}
                  onClick={() => onPageChange?.(page + 1)}
                  className="h-8"
                  data-testid="pagination-next"
                >
                  次へ
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}

// Enhanced PropertyCard with similarity display
function PropertyCardEnhanced({
  property,
  showSimilarity,
}: {
  property: PropertySummary;
  showSimilarity: boolean;
}) {
  return (
    <div className="relative">
      <PropertyCard property={property} />
      {showSimilarity && property.similarity != null && (
        <div className="absolute bottom-4 right-4 rounded-md bg-blue-600 px-2 py-1 text-xs font-medium text-white">
          類似度 {(property.similarity * 100).toFixed(1)}%
        </div>
      )}
      {property.highlight?.note && (
        <div className="mt-2 rounded-md bg-yellow-50 px-3 py-2 text-xs">
          <HighlightText text={property.highlight.note} />
        </div>
      )}
    </div>
  );
}

// Table view component
function PropertyTable({
  properties,
  showSimilarity,
}: {
  properties: PropertySummary[];
  showSimilarity: boolean;
}) {
  function resolveDetailUrl(property: PropertySummary) {
    const scope =
      property.scope === "published" ? "published" : "draft";
    return `/properties/${property.propertyKey}?scope=${scope}`;
  }

  function truncateKey(key: string) {
    if (key.length <= 12) return key;
    return `${key.slice(0, 8)}...`;
  }

  return (
    <div className="overflow-x-auto" data-testid="property-table">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="w-20 px-3 py-2 text-left text-xs font-medium text-gray-500">
              サムネ
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
              物件キー
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
              エリア
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
              種別
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
              価格
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
              駅徒歩
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
              ランク
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
              掲載日
            </th>
            {showSimilarity && (
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                類似度
              </th>
            )}
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
              ハイライト
            </th>
          </tr>
        </thead>
        <tbody>
          {properties.map((property) => (
            <tr
              key={property.propertyKey}
              className="border-b border-gray-100 transition-colors hover:bg-gray-50"
              data-testid="property-table-row"
            >
              <td className="px-3 py-2">
                <Link to={resolveDetailUrl(property)}>
                  <div className="h-12 w-16 overflow-hidden rounded bg-gray-100">
                    {property.thumbnailUrl || property.previewSm ? (
                      <img
                        src={property.thumbnailUrl || property.previewSm}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400 text-[10px]">
                        No img
                      </div>
                    )}
                  </div>
                </Link>
              </td>
              <td className="px-3 py-2">
                <Link
                  to={resolveDetailUrl(property)}
                  className="text-blue-600 hover:underline"
                >
                  {truncateKey(property.propertyKey)}
                </Link>
                <div className="flex gap-1 mt-0.5">
                  <span
                    className={`inline-block rounded px-1 py-0.5 text-[10px] font-medium ${
                      property.scope === "published"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {property.scope === "published" ? "PUB" : "DFT"}
                  </span>
                </div>
              </td>
              <td className="px-3 py-2 text-xs text-gray-700">
                {areaLabels[property.area] ?? property.area}
              </td>
              <td className="px-3 py-2 text-xs text-gray-700">
                {typeLabels[property.propertyType] ?? property.propertyType}
              </td>
              <td className="px-3 py-2 text-xs font-medium text-gray-900">
                {formatPrice(property.priceJpy)}
              </td>
              <td className="px-3 py-2 text-xs text-gray-700">
                {property.stationWalkMin != null
                  ? `${property.stationWalkMin}分`
                  : "-"}
              </td>
              <td className="px-3 py-2">
                {property.priorityRank && (
                  <span className="inline-block rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium">
                    {property.priorityRank}
                  </span>
                )}
              </td>
              <td className="px-3 py-2 text-xs text-gray-500">
                {property.listedDate ?? "-"}
              </td>
              {showSimilarity && (
                <td className="px-3 py-2 text-xs">
                  {property.similarity != null ? (
                    <span className="rounded bg-blue-100 px-1.5 py-0.5 text-blue-700">
                      {property.similarity.toFixed(2)}
                    </span>
                  ) : (
                    "-"
                  )}
                </td>
              )}
              <td className="max-w-[200px] px-3 py-2 text-xs text-gray-600">
                {property.highlight?.note ? (
                  <div className="line-clamp-2">
                    <HighlightText text={property.highlight.note} />
                  </div>
                ) : (
                  "-"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Safe highlight text renderer
function HighlightText({ text }: { text: string }) {
  // <em>タグをReactで安全にレンダリング
  const parts = text.split(/(<em>.*?<\/em>)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("<em>") && part.endsWith("</em>")) {
          const content = part.slice(4, -5);
          return (
            <mark
              key={index}
              className="bg-yellow-200 px-0.5 font-medium text-gray-900"
            >
              {content}
            </mark>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}
