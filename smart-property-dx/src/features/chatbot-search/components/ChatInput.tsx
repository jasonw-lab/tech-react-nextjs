import { Send } from "lucide-react";
import { useState, useRef, useEffect, type KeyboardEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { testIds } from "@/shared/constants/testIds";

type ChatInputProps = {
  onSend: (message: string) => void;
  isLoading: boolean;
  placeholder?: string;
};

export function ChatInput({
  onSend,
  isLoading,
  placeholder = "検索条件を入力してください（例：横浜駅近くで2LDK、価格は1億以下）",
}: ChatInputProps) {
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 送信後にフォーカスを維持
  useEffect(() => {
    if (!isLoading && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isLoading]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      onSend(message.trim());
      setMessage("");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter で送信、Shift+Enter で改行
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (message.trim() && !isLoading) {
        onSend(message.trim());
        setMessage("");
      }
    }
  };

  // テキストエリアの高さを自動調整
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  }, [message]);

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <textarea
        ref={textareaRef}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={isLoading}
        rows={1}
        className="flex-1 resize-none rounded-lg border border-gray-200 px-4 py-2.5 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-50"
        data-testid={testIds.chatSearchInput}
        aria-label="検索条件を入力"
      />
      <Button
        type="submit"
        disabled={!message.trim() || isLoading}
        className="h-auto shrink-0 rounded-lg px-4"
        data-testid={testIds.chatSearchSendButton}
        aria-label="検索を送信"
      >
        {isLoading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
        ) : (
          <Send className="h-4 w-4" aria-hidden="true" />
        )}
      </Button>
    </form>
  );
}
