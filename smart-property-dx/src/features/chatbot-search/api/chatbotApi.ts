import { httpClient } from "@/shared/api/httpClient";
import { useAuthStore } from "@/features/auth/authStore";
import { chatbotMockApi } from "./chatbotMock";
import type {
  ChatbotSearchRequest,
  ChatbotSearchResponseData,
} from "../types/chatbotTypes";

const CHATBOT_API_PATH = "/api/v1/properties/chatbot/search";

/**
 * モックモードを有効にするかどうか
 * 環境変数または固定値で制御
 * TODO: Backend APIが完成したらfalseに変更
 */
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

/**
 * 実API呼び出し
 */
async function searchRealApi(request: ChatbotSearchRequest): Promise<ChatbotSearchResponseData> {
  const token = useAuthStore.getState().token;

  const response = await httpClient<ChatbotSearchResponseData>(
    CHATBOT_API_PATH,
    {
      method: "POST",
      body: JSON.stringify(request),
      token,
    },
    "realty"
  );

  return response;
}

/**
 * Chatbot検索APIクライアント
 */
export const chatbotApi = {
  /**
   * Chatbot検索を実行
   * USE_MOCKがtrueの場合はモックAPIを使用
   */
  search: async (request: ChatbotSearchRequest): Promise<ChatbotSearchResponseData> => {
    if (USE_MOCK) {
      return chatbotMockApi.search(request);
    }
    return searchRealApi(request);
  },
};
