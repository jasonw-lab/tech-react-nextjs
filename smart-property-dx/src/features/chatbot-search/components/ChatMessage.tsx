import { Bot, User } from "lucide-react";
import type { ChatMessage as ChatMessageType } from "../types/chatbotTypes";
import { testIds } from "@/shared/constants/testIds";
import { SearchConditionPreview } from "./SearchConditionPreview";

type ChatMessageProps = {
  message: ChatMessageType;
};

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";
  const isLoading = message.content === "検索中...";

  return (
    <div
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
      data-testid={
        isUser ? testIds.chatSearchUserMessage : testIds.chatSearchAssistantMessage
      }
      aria-label={isUser ? "あなたのメッセージ" : "アシスタントの応答"}
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-600"
        }`}
      >
        {isUser ? (
          <User className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Bot className="h-4 w-4" aria-hidden="true" />
        )}
      </div>
      <div
        className={`flex max-w-[85%] flex-col gap-2 ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`rounded-2xl px-4 py-2 text-sm ${
            isUser
              ? "bg-blue-600 text-white"
              : "bg-gray-100 text-gray-900"
          }`}
        >
          {isLoading ? (
            <div
              className="flex items-center gap-2"
              data-testid={testIds.chatSearchLoading}
              aria-busy="true"
            >
              <span className="flex gap-1">
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400" />
              </span>
              <span className="text-gray-500">検索中...</span>
            </div>
          ) : (
            <p className="whitespace-pre-wrap">{message.content}</p>
          )}
        </div>

        {/* 検索結果件数の表示 */}
        {!isUser && message.resultCount !== undefined && message.resultCount > 0 && (
          <span className="text-xs text-gray-500" aria-live="polite">
            {message.resultCount.toLocaleString("ja-JP")}件の物件が見つかりました
          </span>
        )}

        {/* 抽出された検索条件のプレビュー */}
        {!isUser && message.searchCondition && (
          <SearchConditionPreview condition={message.searchCondition} />
        )}
      </div>
    </div>
  );
}
