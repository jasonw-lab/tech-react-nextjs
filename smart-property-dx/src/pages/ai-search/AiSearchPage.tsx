import { ChatPanel } from "@/features/chatbot-search/components/ChatPanel";
import { ChatResultList } from "@/features/chatbot-search/components/ChatResultList";
import { testIds } from "@/shared/constants/testIds";

/**
 * AI検索ページ
 *
 * 自然言語による対話的検索を提供する独立した画面。
 * - タブなし（属性検索/全文検索/画像検索のタブを表示しない）
 * - チャットパネルと検索結果エリアで構成
 */
export function AiSearchPage() {
  return (
    <div data-testid={testIds.aiSearchPage}>
      <div className="grid h-[calc(100vh-12rem)] gap-0 lg:grid-cols-[24rem_minmax(0,1fr)]">
        {/* チャットパネル（左側/上部） */}
        <div className="min-h-0 border-r border-gray-100 bg-white lg:h-full">
          <ChatPanel />
        </div>

        {/* 検索結果エリア（右側/下部） */}
        <div className="min-h-0 overflow-y-auto bg-gray-50 p-5 lg:h-full">
          <ChatResultList />
        </div>
      </div>
    </div>
  );
}
