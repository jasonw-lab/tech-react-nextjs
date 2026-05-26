import type { PropertySummary } from "@/entities/property/model/propertyTypes";

/**
 * 検索条件（PropertyLookupReq と同一構造）
 */
export type SearchCondition = {
  scope?: "published" | "draft" | "all";
  keyword?: string;
  searchItems?: {
    area?: string[];
    priceJpyMin?: number;
    priceJpyMax?: number;
    propertyType?: string[];
    stationWalkMax?: number;
  };
  sortBy?: string;
  orderBy?: "asc" | "desc";
  page?: number;
  size?: number;
};

/**
 * 会話メッセージ
 */
export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  searchCondition?: SearchCondition;
  resultCount?: number;
};

/**
 * 会話履歴（APIリクエスト用）
 */
export type ConversationHistoryItem = {
  role: "user" | "assistant";
  content: string;
  extractedCondition?: SearchCondition;
};

/**
 * Chatbot検索リクエスト
 */
export type ChatbotSearchRequest = {
  message: string;
  conversationHistory?: ConversationHistoryItem[];
  previousCondition?: SearchCondition;
};

/**
 * 検索結果（PageResult形式）
 */
export type ChatbotSearchResults = {
  list: PropertySummary[];
  total: number;
};

/**
 * Chatbot検索レスポンス（APIレスポンスのdata部分）
 */
export type ChatbotSearchResponseData = {
  reply: string;
  extractedCondition: SearchCondition | null;
  extractionMethod: "rule_based" | "llm_supplemented" | "llm_only" | "none";
  llmUsed: boolean;
  searchResults: ChatbotSearchResults | null;
  clarificationNeeded: boolean;
  clarificationQuestion: string | null;
};

/**
 * API レスポンス（既存形式と統一）
 */
export type ChatbotSearchResponse = {
  code: string;
  msg: string;
  data: ChatbotSearchResponseData;
};
