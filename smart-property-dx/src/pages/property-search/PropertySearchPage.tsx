import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { SearchConditionPanel } from "@/features/property-search/components/SearchConditionPanel";
import { PropertyMapPanel } from "@/features/property-search/components/PropertyMapPanel";
import { PropertyResultList } from "@/features/property-search/components/PropertyResultList";
import { usePropertySearchParams } from "@/features/property-search/hooks/usePropertySearchParams";
import { propertyListQuery } from "@/entities/property/query/propertyQueries";
import { propertyKeys } from "@/entities/property/query/propertyQueryKeys";
import type { PropertySearchParams, SortBy } from "@/entities/property/model/propertyTypes";
import { ChatSearchTab } from "@/features/chatbot-search";
import { testIds } from "@/shared/constants/testIds";

type SearchTab = "attribute" | "fulltext" | "image" | "chat";

export function PropertySearchPage() {
  const { t } = useTranslation();
  const { params, updateParams } = usePropertySearchParams();
  const queryClient = useQueryClient();

  // 現在のタブ
  const [activeTab, setActiveTab] = useState<SearchTab>("attribute");

  // Draft params for filters (not yet submitted)
  const [draftParams, setDraftParams] = useState<Partial<PropertySearchParams>>({});

  // Merge confirmed params with draft for display
  const displayParams = { ...params, ...draftParams };

  // Query uses confirmed params (URL-based)
  const propertyQuery = useQuery(propertyListQuery(params));

  const properties = propertyQuery.data?.records ?? propertyQuery.data?.list ?? [];
  const total = propertyQuery.data?.total ?? 0;

  // 類似画像検索が有効かどうか
  const isImageSearchActive = useMemo(() => {
    return !!(params.referenceAsset || params.embeddingRef);
  }, [params.referenceAsset, params.embeddingRef]);

  // Sync draft params when URL params change (e.g., browser back/forward)
  useEffect(() => {
    setDraftParams((prev) => (Object.keys(prev).length === 0 ? prev : {}));
  }, [params]);

  // Handle filter changes (update draft, don't trigger search yet)
  const handleFilterChange = useCallback((next: Partial<PropertySearchParams>) => {
    setDraftParams((prev) => ({ ...prev, ...next }));
  }, []);

  // Handle search button click - commit draft to URL and trigger search
  const handleSearch = useCallback(
    (keyword?: string) => {
      // Clear image search params when doing text search
      updateParams({
        ...draftParams,
        keyword,
        referenceAsset: undefined,
        embeddingRef: undefined,
        topK: undefined,
        page: 0,
      });
      setDraftParams({});
      // 検索条件が URL と同じでも明示的に再フェッチさせる（ボタン押下のフィードバック確保）
      queryClient.invalidateQueries({ queryKey: propertyKeys.lists() });
    },
    [draftParams, updateParams, queryClient]
  );

  // Handle image search - commit image search params to URL
  const handleImageSearch = useCallback(
    (imageParams: Partial<PropertySearchParams>) => {
      updateParams({
        ...draftParams,
        ...imageParams,
        keyword: undefined, // Clear keyword when doing image search
      });
      setDraftParams({});
      queryClient.invalidateQueries({ queryKey: propertyKeys.lists() });
    },
    [draftParams, updateParams, queryClient]
  );

  // Handle pagination - immediate update
  function handlePageChange(page: number) {
    updateParams({ ...draftParams, page });
    setDraftParams({});
  }

  function handleSizeChange(size: number) {
    updateParams({ ...draftParams, size, page: 0 });
    setDraftParams({});
  }

  // Handle sort change - immediate search (per spec §4.5)
  function handleSortChange(sortBy: SortBy, orderBy: "asc" | "desc") {
    updateParams({ ...draftParams, sortBy, orderBy, page: 0 });
    setDraftParams({});
  }

  const getTabClassName = (tab: SearchTab) => {
    const isActive = activeTab === tab || (tab === "image" && isImageSearchActive && activeTab !== "chat");
    return `cursor-pointer py-4 transition-colors ${
      isActive
        ? "border-b-2 border-[#0f172a] text-[#0f172a]"
        : "text-[#64748b] hover:text-[#0f172a]"
    }`;
  };

  return (
    <section className="space-y-0" data-testid="property-search-page">
      <div className="-mx-4 -mt-4 border-b border-gray-100 bg-white px-4 lg:-mx-6 lg:-mt-6 lg:px-6">
        <div className="flex h-auto flex-col gap-3 py-3 lg:h-14 lg:flex-row lg:items-center lg:justify-between lg:py-0">
          <div className="flex gap-6 overflow-x-auto text-sm">
            <button
              type="button"
              className={getTabClassName("attribute")}
              onClick={() => setActiveTab("attribute")}
              data-testid={testIds.searchTabAttribute}
            >
              {t("search.attributeTab")}
            </button>
            <button
              type="button"
              className={getTabClassName("fulltext")}
              onClick={() => setActiveTab("fulltext")}
              data-testid={testIds.searchTabFulltext}
            >
              {t("search.fullTextTab")}
            </button>
            <button
              type="button"
              className={getTabClassName("image")}
              onClick={() => setActiveTab("image")}
              data-testid={testIds.searchTabImage}
            >
              {t("search.imageTab")}
              {isImageSearchActive && (
                <span className="ml-1 inline-block h-2 w-2 rounded-full bg-blue-600" />
              )}
            </button>
            <button
              type="button"
              className={getTabClassName("chat")}
              onClick={() => setActiveTab("chat")}
              data-testid={testIds.searchTabChat}
            >
              チャット検索
            </button>
          </div>
          <p className="text-xs text-[#45464d]">{t("search.urlSync")}</p>
        </div>
      </div>

      {/* チャット検索タブ */}
      {activeTab === "chat" ? (
        <ChatSearchTab />
      ) : (
        /* 従来の検索UI */
        <div className="grid gap-0 xl:grid-cols-[18rem_minmax(0,1fr)]">
          <SearchConditionPanel
            params={displayParams as PropertySearchParams}
            onChange={handleFilterChange}
            onSearch={handleSearch}
            onImageSearch={handleImageSearch}
            isSearching={propertyQuery.isFetching}
            isImageSearchActive={isImageSearchActive}
          />
          <div className="min-w-0 p-5">
            <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_22rem]">
              <PropertyResultList
                properties={properties}
                total={total}
                isLoading={propertyQuery.isLoading}
                errorMessage={propertyQuery.error ? t("search.fetchError") : undefined}
                page={params.page}
                size={params.size}
                sortBy={params.sortBy}
                orderBy={params.orderBy}
                topK={params.topK}
                isImageSearch={isImageSearchActive}
                onPageChange={handlePageChange}
                onSizeChange={handleSizeChange}
                onSortChange={handleSortChange}
              />
              <PropertyMapPanel properties={properties} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
