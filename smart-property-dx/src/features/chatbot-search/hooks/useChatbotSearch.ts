import { useMutation } from "@tanstack/react-query";
import { useChatbotStore } from "../stores/chatbotStore";
import { chatbotApi } from "../api/chatbotApi";
import type {
  ChatbotSearchRequest,
  ConversationHistoryItem,
} from "../types/chatbotTypes";

export function useChatbotSearch() {
  const {
    currentCondition,
    addUserMessage,
    addAssistantMessage,
    setSearchResults,
    setCurrentCondition,
    setLoading,
    setError,
  } = useChatbotStore();

  const mutation = useMutation({
    mutationFn: chatbotApi.search,
    onMutate: () => {
      setLoading(true);
      setError(null);
      // 一時的な「検索中」メッセージを追加
      addAssistantMessage("検索中...");
    },
    onSuccess: (data) => {
      // 最後のアシスタントメッセージを実際の応答に更新
      const store = useChatbotStore.getState();
      const updatedMessages = [...store.messages];
      const lastIndex = updatedMessages.length - 1;
      if (lastIndex >= 0 && updatedMessages[lastIndex].role === "assistant") {
        updatedMessages[lastIndex] = {
          ...updatedMessages[lastIndex],
          content: data.reply,
          searchCondition: data.extractedCondition ?? undefined,
          resultCount: data.searchResults?.total,
        };
        useChatbotStore.setState({ messages: updatedMessages });
      }

      if (data.searchResults) {
        setSearchResults(
          data.searchResults.list,
          data.searchResults.total,
          data.extractedCondition?.page ?? 0,
          data.extractedCondition?.size ?? 20
        );
      } else {
        setSearchResults([], 0, 0, 20);
      }

      if (data.extractedCondition) {
        setCurrentCondition(data.extractedCondition);
      }
    },
    onError: (error: Error) => {
      setError(error.message || "検索中にエラーが発生しました");
      // エラー時は最後のアシスタントメッセージを更新
      const store = useChatbotStore.getState();
      const updatedMessages = [...store.messages];
      const lastIndex = updatedMessages.length - 1;
      if (lastIndex >= 0 && updatedMessages[lastIndex].role === "assistant") {
        updatedMessages[lastIndex] = {
          ...updatedMessages[lastIndex],
          content: "申し訳ございません。検索中にエラーが発生しました。もう一度お試しください。",
        };
        useChatbotStore.setState({ messages: updatedMessages });
      }
    },
    onSettled: () => {
      setLoading(false);
    },
  });

  const search = (message: string) => {
    // まずユーザーメッセージを追加
    addUserMessage(message);

    // 会話履歴を構築（最大30件）
    const currentMessages = useChatbotStore.getState().messages;
    const conversationHistory: ConversationHistoryItem[] = currentMessages
      .slice(-30)
      .map((msg) => ({
        role: msg.role,
        content: msg.content,
        extractedCondition: msg.searchCondition,
      }));

    const request: ChatbotSearchRequest = {
      message,
      conversationHistory,
      previousCondition: currentCondition ?? undefined,
    };

    mutation.mutate(request);
  };

  return {
    search,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
}
