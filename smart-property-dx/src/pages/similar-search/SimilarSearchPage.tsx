import { useCallback, useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Camera, Image, RotateCw, Search, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchSimilarProperties } from "@/entities/property/api/propertyApi";
import type {
  SimilarSearchResponse,
  PropertySummary,
  DemoImage,
} from "@/entities/property/model/propertyTypes";
import { testIds } from "@/shared/constants/testIds";
import { areaLabels, propertyImages } from "@/shared/mocks/data/phase0Ui";
import { ImageSearchPopup, DEMO_IMAGES } from "./components/ImageSearchPopup";

type SearchOrigin = {
  type: "property" | "image" | "demo" | null;
  propertyId?: string;
  imageId?: string;
  demoRef?: string;
};

export function SimilarSearchPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // State
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [data, setData] = useState<SimilarSearchResponse | null>(null);
  const [limit, setLimit] = useState(20);

  // クライアント側フィルタ状態
  const [filterPropertyTypes, setFilterPropertyTypes] = useState<string[]>(["Single Family Residential"]);
  const [filterMinScore, setFilterMinScore] = useState(0);

  // 選択した DEMO 画像の状態
  const [selectedDemoImage, setSelectedDemoImage] = useState<DemoImage | null>(null);

  // URL パラメータから検索起点を取得（純粋関数：副作用なし）
  const getSearchOrigin = useCallback((): SearchOrigin => {
    const propertyId = searchParams.get("propertyId");
    const imageId = searchParams.get("imageId");
    const demoRef = searchParams.get("demoRef");

    if (propertyId) {
      return { type: "property", propertyId };
    }
    if (imageId) {
      return { type: "image", imageId };
    }
    if (demoRef) {
      return { type: "demo", demoRef };
    }
    return { type: null };
  }, [searchParams]);

  // limit を URL から同期（副作用は effect で）
  useEffect(() => {
    const limitParam = searchParams.get("limit");
    if (!limitParam) return;
    const parsed = parseInt(limitParam, 10);
    if (!isNaN(parsed) && parsed >= 1 && parsed <= 50) {
      setLimit((prev) => (prev === parsed ? prev : parsed));
    }
  }, [searchParams]);

  // API 呼び出し
  const fetchData = useCallback(async (origin: SearchOrigin, currentLimit: number) => {
    if (!origin.type) {
      setData(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    setErrorCode(null);

    try {
      const response = await fetchSimilarProperties({
        propertyId: origin.propertyId,
        imageId: origin.imageId,
        demoRef: origin.demoRef,
        limit: currentLimit,
        minScore: 0.0,
        excludeSameProperty: true,
      });
      setData(response);
    } catch (err: unknown) {
      const errorObj = err as { code?: string; message?: string };
      setErrorCode(errorObj.code || null);
      if (errorObj.code === "VECTOR_NOT_READY") {
        setError(t("similarSearch.errorVectorNotReady"));
      } else if (errorObj.code === "LISTING_NOT_FOUND") {
        setError(t("similarSearch.errorNotFound"));
      } else if (errorObj.code === "DEMO_REF_NOT_FOUND") {
        setError(t("similarSearch.errorDemoNotFound"));
      } else {
        setError(t("similarSearch.errorGeneric"));
      }
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  // 初期表示 & URL パラメータ変更時
  useEffect(() => {
    const origin = getSearchOrigin();
    fetchData(origin, limit);

    // URL パラメータから DEMO 画像を復元
    if (origin.type === "demo" && origin.demoRef) {
      const demoImage = DEMO_IMAGES.find((img) => img.demoRef === origin.demoRef);
      if (demoImage) {
        setSelectedDemoImage(demoImage);
      }
    } else if (origin.type !== "demo") {
      setSelectedDemoImage(null);
    }
  }, [searchParams, fetchData, getSearchOrigin, limit]);

  // DEMO 画像検索実行
  const handleDemoSearch = (demoImage: DemoImage) => {
    setSelectedDemoImage(demoImage);
    setSearchParams({ demoRef: demoImage.demoRef, limit: String(limit) });
  };

  // 表示件数変更
  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    const origin = getSearchOrigin();
    if (origin.type === "property" && origin.propertyId) {
      setSearchParams({ propertyId: origin.propertyId, limit: String(newLimit) });
    } else if (origin.type === "demo" && origin.demoRef) {
      setSearchParams({ demoRef: origin.demoRef, limit: String(newLimit) });
    } else if (origin.type === "image" && origin.imageId) {
      setSearchParams({ imageId: origin.imageId, limit: String(newLimit) });
    }
  };

  // リロード
  const handleReload = () => {
    const origin = getSearchOrigin();
    fetchData(origin, limit);
  };

  // 物件カードクリック
  const handlePropertyClick = (propertyKey: string) => {
    navigate(`/properties/${propertyKey}?scope=published`);
  };

  const origin = getSearchOrigin();
  const hasSearchOrigin = origin.type !== null;

  // クライアント側フィルタ適用
  const filteredResults = data?.list.filter((property) => {
    // 類似度フィルタ
    if (property.similarity != null && property.similarity * 100 < filterMinScore) {
      return false;
    }
    return true;
  }) ?? [];

  const totalCount = data?.total ?? 0;
  const filteredCount = filteredResults.length;
  const isFiltered = filterMinScore > 0 && filteredCount !== totalCount;

  // フィルタクリア
  const handleClearFilters = () => {
    setFilterPropertyTypes(["Single Family Residential"]);
    setFilterMinScore(0);
  };

  return (
    <section className="space-y-6" data-testid={testIds.similarSearchPage}>
      {/* ヘッダーカード */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-4 shadow-[0_4px_6px_rgba(19,27,46,0.03)]">
        <div className="grid gap-4 lg:grid-cols-[8rem_minmax(0,1fr)_auto] lg:items-center">
          {/* 基準物件サムネイル / DEMO 画像 */}
          <div
            className="relative h-24 overflow-hidden rounded-sm border border-gray-200"
            data-testid={testIds.referenceThumbnail}
          >
            {/* DEMO 画像選択時 */}
            {selectedDemoImage ? (
              <img
                src={selectedDemoImage.thumbnailUrl}
                alt={selectedDemoImage.title}
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = propertyImages[0];
                }}
              />
            ) : data?.reference?.thumbnailUrl ? (
              <img
                src={data.reference.thumbnailUrl}
                alt=""
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = propertyImages[0];
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-muted">
                <Camera className="h-8 w-8 text-muted-foreground" />
              </div>
            )}
            <span className="absolute inset-x-0 top-0 bg-[#131b2e]/90 px-2 py-1 text-center text-[11px] font-medium text-white">
              {t("similarSearch.exterior")}
            </span>
          </div>

          {/* タイトル & 説明 */}
          <div data-testid={testIds.referencePropertyCard}>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold text-[#0b1c30]">
                {t("similarSearch.title")}
              </h1>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsPopupOpen(true)}
                className="gap-1"
                data-testid={testIds.imageSearchButton}
              >
                <Camera className="h-4 w-4" />
                {t("similarSearch.imageSearch")}
              </Button>
            </div>
            <p className="mt-1 max-w-3xl text-sm text-[#45464d]">
              {selectedDemoImage?.title || data?.reference?.title || t("similarSearch.description")}
            </p>
            {hasSearchOrigin && !isLoading && !error && data && (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span
                  className="inline-flex items-center gap-1 rounded-sm border border-gray-200 bg-[#e5eeff] px-2 py-1 text-[11px] font-medium text-[#0b1c30]"
                  data-testid={testIds.searchCompleteBadge}
                >
                  <Search className="h-3 w-3" aria-hidden="true" />
                  {t("similarSearch.vectorComplete")}
                </span>
                <span className="text-xs text-[#45464d]" data-testid={testIds.resultCount}>
                  {isFiltered
                    ? t("similarSearch.showingFiltered", { showing: filteredCount, total: totalCount })
                    : t("similarSearch.matchesFoundCount", { count: totalCount })}
                </span>
              </div>
            )}
          </div>

          {/* 表示件数セレクタ */}
          <div data-testid={testIds.limitSelector}>
            <p className="mb-2 text-[11px] font-medium tracking-[0.05em] text-[#45464d]">
              {t("similarSearch.displayLimit")}
            </p>
            <div className="inline-flex rounded-xl border border-gray-200 bg-white shadow-sm p-1">
              {[10, 20, 50].map((l) => (
                <button
                  key={l}
                  onClick={() => handleLimitChange(l)}
                  className={
                    limit === l
                      ? "rounded-md bg-[#131b2e] px-3 py-1 text-xs font-semibold text-white"
                      : "px-3 py-1 text-xs font-semibold text-[#45464d]"
                  }
                  type="button"
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* メインコンテンツ */}
      <div className="grid gap-5 xl:grid-cols-[18rem_minmax(0,1fr)]">
        {/* フィルターパネル（サイドバー） */}
        <aside
          className="rounded-xl border border-gray-200 bg-white shadow-sm p-4"
          data-testid={testIds.filterPanel}
        >
          <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-3">
            <h2 className="text-xs font-semibold tracking-[0.05em] text-[#0b1c30]">
              {t("similarSearch.refineResults")}
            </h2>
            <button
              type="button"
              className="text-[11px] font-medium text-[#131b2e]"
              onClick={handleClearFilters}
              data-testid={testIds.clearFiltersButton}
            >
              {t("common.clearAll")}
            </button>
          </div>
          <div className="space-y-5">
            <fieldset className="space-y-2" data-testid={testIds.propertyTypeFilter}>
              <legend className="text-[11px] font-medium text-[#45464d]">
                {t("similarSearch.assetClass")}
              </legend>
              {["Single Family Residential", "Multi-Family", "Commercial Low-Rise"].map(
                (item, index) => (
                  <label key={item} className="flex items-center gap-2 text-sm text-[#0b1c30]">
                    <input
                      type="checkbox"
                      defaultChecked={index === 0}
                      className="h-4 w-4 accent-[#131b2e]"
                    />
                    {item}
                  </label>
                )
              )}
            </fieldset>
            <fieldset className="space-y-2" data-testid={testIds.similaritySlider}>
              <legend className="text-[11px] font-medium text-[#45464d]">
                {t("similarSearch.similarityScore")}
              </legend>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={filterMinScore}
                onChange={(e) => setFilterMinScore(Number(e.target.value))}
                className="w-full h-1 rounded bg-[#d3e4fe] accent-[#131b2e]"
              />
              <p className="text-xs text-[#45464d]">&gt; {filterMinScore}%</p>
            </fieldset>
            <fieldset className="space-y-2">
              <legend className="text-[11px] font-medium text-[#45464d]">
                {t("similarSearch.yearBuilt")}
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder={t("common.min")} className="h-9 rounded-md border-gray-200" />
                <Input placeholder={t("common.max")} className="h-9 rounded-md border-gray-200" />
              </div>
            </fieldset>
          </div>
        </aside>

        {/* 結果エリア */}
        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs text-[#45464d]">
              {data ? t("similarSearch.showingResults", { count: data.total }) : ""}
            </p>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-sm border-gray-200"
              aria-label={t("common.reload")}
              onClick={handleReload}
              disabled={isLoading}
              data-testid={testIds.reloadButton}
            >
              <RotateCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} aria-hidden="true" />
            </Button>
          </div>

          {/* ローディング */}
          {isLoading && (
            <div
              className="flex items-center justify-center py-12"
              data-testid={testIds.similarSearchLoading}
            >
              <div className="text-center">
                <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">{t("similarSearch.searching")}</p>
              </div>
            </div>
          )}

          {/* エラー: VECTOR_NOT_READY */}
          {!isLoading && errorCode === "VECTOR_NOT_READY" && (
            <div
              className="flex flex-col items-center justify-center py-12 text-center"
              data-testid={testIds.similarSearchVectorNotReady}
            >
              <AlertCircle className="mb-3 h-12 w-12 text-yellow-500" />
              <h3 className="text-lg font-semibold">{t("similarSearch.vectorNotReadyTitle")}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t("similarSearch.vectorNotReadyDesc")}</p>
            </div>
          )}

          {/* エラー: その他 */}
          {!isLoading && error && errorCode !== "VECTOR_NOT_READY" && (
            <div
              className="flex flex-col items-center justify-center py-12 text-center"
              data-testid={testIds.similarSearchError}
            >
              <AlertCircle className="mb-3 h-12 w-12 text-destructive" />
              <h3 className="text-lg font-semibold">{t("common.errorTitle")}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" className="mt-4" onClick={handleReload}>
                {t("common.reload")}
              </Button>
            </div>
          )}

          {/* 基準物件未選択 */}
          {!isLoading && !error && !hasSearchOrigin && (
            <div
              className="flex flex-col items-center justify-center py-12 text-center"
              data-testid={testIds.similarSearchNoProperty}
            >
              <Image className="mb-3 h-12 w-12 text-muted-foreground" />
              <h3 className="text-lg font-semibold">{t("similarSearch.selectProperty")}</h3>
            </div>
          )}

          {/* 結果0件 */}
          {!isLoading && !error && hasSearchOrigin && data && filteredCount === 0 && (
            <div
              className="flex flex-col items-center justify-center py-12 text-center"
              data-testid={testIds.similarSearchEmpty}
            >
              <Search className="mb-3 h-12 w-12 text-muted-foreground" />
              <h3 className="text-lg font-semibold">{t("similarSearch.emptyTitle")}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {t("similarSearch.emptyDescription")}
              </p>
            </div>
          )}

          {/* 結果グリッド */}
          {!isLoading && !error && data && filteredCount > 0 && (
            <div
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
              data-testid={testIds.similarResultsGrid}
            >
              {filteredResults.map((property, index) => (
                <article
                  key={property.propertyKey}
                  className="cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm shadow-[0_2px_8px_rgba(19,27,46,0.02)] transition-shadow hover:shadow-md"
                  onClick={() => handlePropertyClick(property.propertyKey)}
                  data-testid={testIds.similarPropertyCard}
                >
                  <div className="relative h-40 border-b border-gray-200">
                    <img
                      src={property.thumbnailUrl ?? propertyImages[index % propertyImages.length]}
                      alt=""
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = propertyImages[index % propertyImages.length];
                      }}
                    />
                    {property.similarity != null && (
                      <span
                        className="absolute right-2 top-2 rounded-sm bg-[#515f74] px-2 py-1 text-xs font-semibold text-white"
                        data-testid={testIds.similarityBadge}
                      >
                        {(property.similarity * 100).toFixed(1)}%
                      </span>
                    )}
                  </div>
                  <div className="space-y-3 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="truncate text-sm font-semibold text-[#0b1c30]">
                        {property.title || property.propertyKey.slice(0, 8)}
                      </h2>
                      <span className="rounded-sm bg-[#dce9ff] px-2 py-1 text-[11px] text-[#0b1c30]">
                        {t("similarSearch.active")}
                      </span>
                    </div>
                    <p className="text-xs text-[#45464d]">
                      {areaLabels[property.area] || property.area}
                    </p>
                    <div className="grid grid-cols-2 gap-2 border-t border-gray-100 pt-3 text-xs">
                      <span>
                        <span className="block text-[#45464d]">{t("similarSearch.built")}</span>
                        {property.listedDate?.slice(0, 4) || "-"}
                      </span>
                      <span>
                        <span className="block text-[#45464d]">{t("detail.price")}</span>
                        {property.priceJpy
                          ? `${(property.priceJpy / 10000).toLocaleString()}万円`
                          : "-"}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 類似画像検索 Popup */}
      <ImageSearchPopup
        open={isPopupOpen}
        onOpenChange={setIsPopupOpen}
        onSearch={handleDemoSearch}
      />
    </section>
  );
}
