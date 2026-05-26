import { MessageSquareText } from "lucide-react";
import { useChatbotStore } from "../stores/chatbotStore";
import { PropertyCard } from "@/entities/property/components/PropertyCard";
import { LoadingState } from "@/shared/components/LoadingState";
import { EmptyState } from "@/shared/components/EmptyState";
import { testIds } from "@/shared/constants/testIds";

export function ChatResultList() {
  const { searchResults, total, isLoading, messages } = useChatbotStore();

  // 検索が実行されていない初期状態
  const hasSearched = messages.some(
    (msg) => msg.role === "assistant" && msg.resultCount !== undefined
  );

  if (isLoading) {
    return (
      <LoadingState
        label="検索中..."
        testId="property-search-loading"
      />
    );
  }

  // 検索が実行されていない場合
  if (!hasSearched) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 rounded-full bg-blue-50 p-4">
          <MessageSquareText className="h-8 w-8 text-blue-600" aria-hidden="true" />
        </div>
        <h3 className="text-lg font-medium text-gray-900">
          チャットで物件を検索
        </h3>
        <p className="mt-2 max-w-sm text-sm text-gray-500">
          左のチャットパネルから自然文で検索条件を入力してください。
          AIがあなたの希望に合った物件を探します。
        </p>
      </div>
    );
  }

  // 検索結果が空の場合
  if (!searchResults || searchResults.length === 0) {
    return (
      <EmptyState
        title="該当する物件が見つかりませんでした"
        description="条件を変更して再度お試しください。例：「もう少し広いエリアで探して」「価格を上げて」"
        testId="property-search-empty"
      />
    );
  }

  return (
    <div data-testid={testIds.propertyResultList}>
      {/* 結果件数 */}
      <div className="mb-4">
        <h2
          className="text-lg font-semibold text-gray-900"
          data-testid={testIds.searchResultsCount}
          aria-live="polite"
        >
          検索結果: {total.toLocaleString("ja-JP")}件
        </h2>
        <p className="text-xs text-gray-500">
          チャットで条件を追加・変更できます
        </p>
      </div>

      {/* 物件グリッド */}
      <div
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        data-testid={testIds.propertyGrid}
      >
        {searchResults.map((property) => (
          <PropertyCard
            key={property.propertyKey}
            property={property}
          />
        ))}
      </div>

      {/* ページング情報（チャット検索ではページング操作を無効化） */}
      {total > searchResults.length && (
        <div className="mt-6 rounded-lg bg-blue-50 px-4 py-3 text-center text-sm text-blue-700">
          さらに{total - searchResults.length}件の物件があります。
          「もっと見せて」と入力すると追加で表示できます。
        </div>
      )}
    </div>
  );
}
