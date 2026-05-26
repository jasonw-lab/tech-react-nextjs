import { Image, Search } from "lucide-react";
import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  PriorityRank,
  PropertySearchParams,
  PropertyScope,
  PropertyType,
  SortBy,
} from "@/entities/property/model/propertyTypes";
import { ImageSearchDialog } from "./ImageSearchDialog";

const scopeOptions: Array<{ label: string; value: PropertyScope }> = [
  { label: "公開", value: "published" },
  { label: "下書き", value: "draft" },
  { label: "横断", value: "all" },
];

const areaOptions = [
  { label: "港区", value: "tokyo-minato" },
  { label: "渋谷区", value: "tokyo-shibuya" },
  { label: "千代田区", value: "tokyo-chiyoda" },
  { label: "目黒区", value: "tokyo-meguro" },
  { label: "新宿区", value: "tokyo-shinjuku" },
];

const propertyTypeOptions: Array<{ label: string; value: PropertyType }> = [
  { label: "マンション", value: "mansion" },
  { label: "戸建", value: "house" },
  { label: "オフィス", value: "office" },
  { label: "土地", value: "land" },
];

const rankOptions: Array<{ label: string; value: PriorityRank }> = [
  { label: "S", value: "S" },
  { label: "A", value: "A" },
  { label: "B", value: "B" },
  { label: "C", value: "C" },
];

const stationWalkOptions = [
  { label: "5分以内", value: 5 },
  { label: "10分以内", value: 10 },
  { label: "15分以内", value: 15 },
  { label: "20分以内", value: 20 },
  { label: "指定なし", value: undefined },
];

const sortByOptions: Array<{ label: string; value: SortBy }> = [
  { label: "掲載日", value: "listedDate" },
  { label: "優先ランク", value: "priorityRank" },
  { label: "価格", value: "priceJpy" },
  { label: "エリア", value: "area" },
  { label: "駅徒歩", value: "stationWalkMin" },
];

const orderByOptions: Array<{ label: string; value: "asc" | "desc" }> = [
  { label: "昇順", value: "asc" },
  { label: "降順", value: "desc" },
];

type SearchConditionPanelProps = {
  params: PropertySearchParams;
  onChange: (next: Partial<PropertySearchParams>) => void;
  onSearch: (keyword?: string) => void;
  onImageSearch?: (params: Partial<PropertySearchParams>) => void;
  isSearching?: boolean;
  isImageSearchActive?: boolean;
};

export function SearchConditionPanel({
  params,
  onChange,
  onSearch,
  onImageSearch,
  isSearching = false,
  isImageSearchActive = false,
}: SearchConditionPanelProps) {
  const { t } = useTranslation();
  const [localKeyword, setLocalKeyword] = useState(params.keyword ?? "");
  const [imageDialogOpen, setImageDialogOpen] = useState(false);

  // Sync localKeyword when params.keyword changes (e.g., URL navigation)
  useEffect(() => {
    setLocalKeyword(params.keyword ?? "");
  }, [params.keyword]);

  function handleScopeChange(scope: PropertyScope) {
    onChange({ scope });
  }

  function toggleArea(area: string) {
    const selectedAreas = params.area ?? [];
    const nextAreas = selectedAreas.includes(area)
      ? selectedAreas.filter((item) => item !== area)
      : [...selectedAreas, area];
    onChange({ area: nextAreas });
  }

  function togglePropertyType(type: PropertyType) {
    const selected = params.propertyType ?? [];
    const next = selected.includes(type)
      ? selected.filter((item) => item !== type)
      : [...selected, type];
    onChange({ propertyType: next });
  }

  function togglePriorityRank(rank: PriorityRank) {
    const selected = params.priorityRank ?? [];
    const next = selected.includes(rank)
      ? selected.filter((item) => item !== rank)
      : [...selected, rank];
    onChange({ priorityRank: next });
  }

  function handlePriceChange(key: "priceJpyMin" | "priceJpyMax", value: string) {
    onChange({ [key]: value ? Number(value) : undefined });
  }

  function handleStationWalkChange(value: number | undefined) {
    onChange({ stationWalkMax: value });
  }

  function handleSortByChange(value: SortBy) {
    onChange({ sortBy: value });
  }

  function handleOrderByChange(value: "asc" | "desc") {
    onChange({ orderBy: value });
  }

  function handleReset() {
    setLocalKeyword("");
    onChange({
      keyword: undefined,
      area: [],
      priceJpyMin: undefined,
      priceJpyMax: undefined,
      propertyType: [],
      priorityRank: [],
      stationWalkMax: undefined,
      sortBy: "listedDate",
      orderBy: "desc",
      referenceAsset: undefined,
      embeddingRef: undefined,
      topK: undefined,
      page: 0,
    });
  }

  function handleSearchSubmit(e?: FormEvent) {
    e?.preventDefault();
    // Pass keyword directly to onSearch to ensure it's included
    onSearch(localKeyword || undefined);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearchSubmit();
    }
  }

  function handleImageSearch(imageParams: Partial<PropertySearchParams>) {
    if (onImageSearch) {
      onImageSearch(imageParams);
    }
  }

  return (
    <aside
      className="border-b border-gray-200 bg-white p-5 xl:min-h-[calc(100vh-7rem)] xl:border-b-0 xl:border-r"
      data-testid="search-condition-panel"
    >
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-[0.05em] text-[#0b1c30]">
          {t("search.filters")}
        </h2>
        <button
          className="text-xs font-medium text-[#0b1c30]"
          type="button"
          onClick={handleReset}
          data-testid="search-reset-button"
        >
          {t("common.clearAll")}
        </button>
      </div>

      <form onSubmit={handleSearchSubmit} className="space-y-5">
        {/* Scope セレクタ */}
        <fieldset className="space-y-2">
          <legend className="text-xs font-medium tracking-[0.08em] text-[#45464d]">
            検索スコープ
          </legend>
          <div className="flex gap-1">
            {scopeOptions.map((option) => (
              <Button
                key={option.value}
                type="button"
                variant={params.scope === option.value ? "default" : "outline"}
                size="sm"
                className="flex-1 text-xs"
                onClick={() => handleScopeChange(option.value)}
                data-testid={`scope-${option.value}`}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </fieldset>

        {/* キーワード + 画像検索ボタン */}
        <fieldset className="space-y-2">
          <legend className="text-xs font-medium tracking-[0.08em] text-[#45464d]">
            {t("search.keyword")}
          </legend>
          <div className="flex gap-2">
            <Input
              value={localKeyword}
              onChange={(event) => setLocalKeyword(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t("common.searchProperties")}
              className="h-9 flex-1 rounded-md border-gray-200 bg-[#f8f9ff] text-xs"
              data-testid="property-search-keyword-input"
            />
            <Button
              type="button"
              variant="outline"
              className="h-9 px-3"
              onClick={() => setImageDialogOpen(true)}
              data-testid="image-search-button"
            >
              <Image className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          {isImageSearchActive && (
            <div className="flex items-center gap-2 rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700">
              <Image className="h-3 w-3" />
              <span>類似度ベース検索中</span>
            </div>
          )}
        </fieldset>

        {/* エリア */}
        <fieldset className="space-y-2">
          <legend className="text-xs font-medium tracking-[0.08em] text-[#45464d]">
            {t("search.location")}
          </legend>
          <div className="space-y-2">
            {areaOptions.map((item) => (
              <label
                key={item.value}
                className="flex items-center gap-2 text-sm text-[#0b1c30]"
              >
                <input
                  type="checkbox"
                  checked={(params.area ?? []).includes(item.value)}
                  onChange={() => toggleArea(item.value)}
                  className="h-4 w-4 rounded-sm accent-[#131b2e]"
                  data-testid={`area-checkbox-${item.value}`}
                />
                {item.label}
              </label>
            ))}
          </div>
        </fieldset>

        {/* 価格帯 */}
        <fieldset className="space-y-2">
          <legend className="text-xs font-medium tracking-[0.08em] text-[#45464d]">
            {t("search.priceRange")}
          </legend>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <Input
              value={params.priceJpyMin ?? ""}
              onChange={(event) =>
                handlePriceChange("priceJpyMin", event.target.value)
              }
              placeholder={t("common.min")}
              inputMode="numeric"
              className="h-9 rounded-sm border-gray-200 text-xs"
              data-testid="price-min-input"
            />
            <span className="text-[#c6c6cd]">-</span>
            <Input
              value={params.priceJpyMax ?? ""}
              onChange={(event) =>
                handlePriceChange("priceJpyMax", event.target.value)
              }
              placeholder={t("common.max")}
              inputMode="numeric"
              className="h-9 rounded-sm border-gray-200 text-xs"
              data-testid="price-max-input"
            />
          </div>
        </fieldset>

        {/* 物件種別 */}
        <fieldset className="space-y-2">
          <legend className="text-xs font-medium tracking-[0.08em] text-[#45464d]">
            {t("search.propertyType")}
          </legend>
          <div className="flex flex-wrap gap-2">
            {propertyTypeOptions.map((item) => (
              <label
                key={item.value}
                className="flex items-center gap-1.5 text-sm text-[#0b1c30]"
              >
                <input
                  type="checkbox"
                  checked={(params.propertyType ?? []).includes(item.value)}
                  onChange={() => togglePropertyType(item.value)}
                  className="h-4 w-4 rounded-sm accent-[#131b2e]"
                  data-testid={`property-type-checkbox-${item.value}`}
                />
                {item.label}
              </label>
            ))}
          </div>
        </fieldset>

        {/* 推奨ランク */}
        <fieldset className="space-y-2">
          <legend className="text-xs font-medium tracking-[0.08em] text-[#45464d]">
            {t("search.priorityRank")}
          </legend>
          <div className="flex gap-2">
            {rankOptions.map((item) => (
              <label
                key={item.value}
                className="flex items-center gap-1.5 text-sm text-[#0b1c30]"
              >
                <input
                  type="checkbox"
                  checked={(params.priorityRank ?? []).includes(item.value)}
                  onChange={() => togglePriorityRank(item.value)}
                  className="h-4 w-4 rounded-sm accent-[#131b2e]"
                  data-testid={`priority-rank-checkbox-${item.value}`}
                />
                {item.label}
              </label>
            ))}
          </div>
        </fieldset>

        {/* 駅徒歩 */}
        <fieldset className="space-y-2">
          <Label className="text-xs font-medium tracking-[0.08em] text-[#45464d]">
            駅徒歩
          </Label>
          <Select
            value={params.stationWalkMax?.toString() ?? "none"}
            onValueChange={(v) =>
              handleStationWalkChange(v === "none" ? undefined : Number(v))
            }
          >
            <SelectTrigger
              className="h-9 text-xs"
              data-testid="station-walk-select"
            >
              <SelectValue placeholder="指定なし" />
            </SelectTrigger>
            <SelectContent>
              {stationWalkOptions.map((item) => (
                <SelectItem
                  key={item.label}
                  value={item.value?.toString() ?? "none"}
                >
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </fieldset>

        {/* ソート */}
        <fieldset className="space-y-2">
          <Label className="text-xs font-medium tracking-[0.08em] text-[#45464d]">
            並び順
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <Select
              value={params.sortBy ?? "listedDate"}
              onValueChange={(v) => handleSortByChange(v as SortBy)}
            >
              <SelectTrigger className="h-9 text-xs" data-testid="sort-by-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortByOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={params.orderBy ?? "desc"}
              onValueChange={(v) => handleOrderByChange(v as "asc" | "desc")}
            >
              <SelectTrigger className="h-9 text-xs" data-testid="order-by-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {orderByOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </fieldset>

        {/* 検索ボタン */}
        <Button
          type="submit"
          className="h-10 w-full rounded-md bg-[#131b2e] text-sm font-medium"
          disabled={isSearching}
          data-testid="search-execute-button"
        >
          {isSearching ? (
            <>
              <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />
              検索中...
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              検索
            </>
          )}
        </Button>
      </form>

      {/* 類似画像検索ダイアログ */}
      <ImageSearchDialog
        open={imageDialogOpen}
        onOpenChange={setImageDialogOpen}
        onSearch={handleImageSearch}
      />
    </aside>
  );
}
