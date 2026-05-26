import { create } from "zustand";
import type { PropertySummary } from "@/entities/property/model/propertyTypes";
import type { ChatMessage, SearchCondition } from "../types/chatbotTypes";

interface ChatbotState {
  // 会話履歴
  messages: ChatMessage[];

  // 現在の検索条件（直前の成功した検索条件）
  currentCondition: SearchCondition | null;

  // 検索結果
  searchResults: PropertySummary[] | null;

  // ページング情報
  total: number;
  page: number;
  size: number;

  // ローディング状態
  isLoading: boolean;

  // エラー状態
  error: string | null;

  // アクション
  addUserMessage: (content: string) => void;
  addAssistantMessage: (
    content: string,
    condition?: SearchCondition | null,
    resultCount?: number
  ) => void;
  setSearchResults: (
    results: PropertySummary[],
    total: number,
    page: number,
    size: number
  ) => void;
  setCurrentCondition: (condition: SearchCondition | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearConversation: () => void;
  updateLastAssistantMessage: (content: string) => void;
}

export const useChatbotStore = create<ChatbotState>((set, get) => ({
  messages: [],
  currentCondition: null,
  searchResults: null,
  total: 0,
  page: 0,
  size: 20,
  isLoading: false,
  error: null,

  addUserMessage: (content) => {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: new Date(),
    };
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  addAssistantMessage: (content, condition, resultCount) => {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content,
      timestamp: new Date(),
      searchCondition: condition ?? undefined,
      resultCount,
    };
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  setSearchResults: (results, total, page, size) =>
    set({ searchResults: results, total, page, size }),

  setCurrentCondition: (condition) => set({ currentCondition: condition }),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  clearConversation: () =>
    set({
      messages: [],
      currentCondition: null,
      searchResults: null,
      total: 0,
      page: 0,
      size: 20,
      error: null,
    }),

  updateLastAssistantMessage: (content) => {
    const { messages } = get();
    const lastIndex = messages.length - 1;
    if (lastIndex >= 0 && messages[lastIndex].role === "assistant") {
      const updated = [...messages];
      updated[lastIndex] = { ...updated[lastIndex], content };
      set({ messages: updated });
    }
  },
}));
