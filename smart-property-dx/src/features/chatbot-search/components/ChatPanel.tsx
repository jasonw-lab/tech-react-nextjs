import { useEffect, useRef } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { useChatbotStore } from "../stores/chatbotStore";
import { useChatbotSearch } from "../hooks/useChatbotSearch";
import { testIds } from "@/shared/constants/testIds";

const WELCOME_MESSAGE =
  "こんにちは！どんな物件をお探しですか？\n\n例えば以下のように入力してください：\n・「横浜駅近くで2LDK、価格は1億以下」\n・「駅徒歩10分以内、ペット可」\n・「東京でファミリー向けのマンション」";

export function ChatPanel() {
  const { messages, isLoading, error, clearConversation } = useChatbotStore();
  const { search } = useChatbotSearch();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 新しいメッセージが追加されたら自動スクロール
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (message: string) => {
    search(message);
  };

  const handleClear = () => {
    clearConversation();
  };

  return (
    <div
      className="flex h-full flex-col"
      data-testid={testIds.chatSearchPanel}
    >
      {/* ヘッダー */}
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <h2 className="text-sm font-medium text-gray-900">チャット検索</h2>
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="h-8 text-xs text-gray-500 hover:text-gray-700"
            data-testid={testIds.chatSearchClearButton}
            aria-label="会話をクリア"
          >
            <RotateCcw className="mr-1 h-3 w-3" aria-hidden="true" />
            クリア
          </Button>
        )}
      </div>

      {/* メッセージリスト */}
      <div
        role="log"
        aria-live="polite"
        aria-label="チャット履歴"
        className="flex-1 overflow-y-auto px-4 py-4"
        data-testid={testIds.chatSearchMessageList}
      >
        <div className="flex flex-col gap-4">
          {/* 初期メッセージ */}
          {messages.length === 0 && (
            <ChatMessage
              message={{
                id: "welcome",
                role: "assistant",
                content: WELCOME_MESSAGE,
                timestamp: new Date(),
              }}
            />
          )}

          {/* 会話履歴 */}
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}

          {/* エラー表示 */}
          {error && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 入力エリア */}
      <div className="border-t border-gray-100 px-4 py-3">
        <ChatInput onSend={handleSend} isLoading={isLoading} />
      </div>
    </div>
  );
}
