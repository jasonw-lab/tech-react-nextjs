import type { ChatbotSearchRequest, ChatbotSearchResponseData } from "../types/chatbotTypes";

/**
 * モック用のデモ物件データ
 */
const mockProperties = [
  {
    propertyKey: "mock-001",
    scope: "published" as const,
    title: "渋谷区神宮前 2LDKマンション",
    area: "tokyo-shibuya",
    propertyType: "mansion",
    priceJpy: 168000000,
    stationWalkMin: 8,
    priorityRank: "A" as const,
    thumbnailUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&h=300&fit=crop",
    listedDate: "2026-05-01",
  },
  {
    propertyKey: "mock-002",
    scope: "published" as const,
    title: "渋谷区道玄坂 1LDKマンション",
    area: "tokyo-shibuya",
    propertyType: "mansion",
    priceJpy: 125000000,
    stationWalkMin: 5,
    priorityRank: "B" as const,
    thumbnailUrl: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=300&fit=crop",
    listedDate: "2026-04-28",
  },
  {
    propertyKey: "mock-003",
    scope: "published" as const,
    title: "渋谷区恵比寿 2LDKマンション",
    area: "tokyo-shibuya",
    propertyType: "mansion",
    priceJpy: 198000000,
    stationWalkMin: 3,
    priorityRank: "S" as const,
    thumbnailUrl: "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=400&h=300&fit=crop",
    listedDate: "2026-05-05",
  },
  {
    propertyKey: "mock-004",
    scope: "published" as const,
    title: "新宿区西新宿 1LDKマンション",
    area: "tokyo-shinjuku",
    propertyType: "mansion",
    priceJpy: 135000000,
    stationWalkMin: 7,
    priorityRank: "A" as const,
    thumbnailUrl: "https://images.unsplash.com/photo-1560185007-5f0bb1866cab?w=400&h=300&fit=crop",
    listedDate: "2026-04-20",
  },
  {
    propertyKey: "mock-005",
    scope: "published" as const,
    title: "横浜みなとみらい 2LDKタワーマンション",
    area: "kanagawa-yokohama",
    propertyType: "mansion",
    priceJpy: 80000000,
    layout: "2LDK",
    stationWalkMin: 5,
    priorityRank: "S" as const,
    thumbnailUrl: "https://images.unsplash.com/photo-1515263487990-61b07816b324?w=400&h=300&fit=crop",
    listedDate: "2026-05-03",
  },
  {
    propertyKey: "mock-006",
    scope: "published" as const,
    title: "横浜駅西口徒歩3分 2LDKマンション",
    area: "kanagawa-yokohama",
    propertyType: "mansion",
    priceJpy: 95000000,
    layout: "2LDK",
    stationWalkMin: 3,
    priorityRank: "A" as const,
    thumbnailUrl: "https://images.unsplash.com/photo-1502672023488-70e25813eb80?w=400&h=300&fit=crop",
    listedDate: "2026-05-06",
  },
  {
    propertyKey: "mock-007",
    scope: "published" as const,
    title: "横浜駅徒歩5分 2LDKマンション",
    area: "kanagawa-yokohama",
    propertyType: "mansion",
    priceJpy: 78000000,
    layout: "2LDK",
    stationWalkMin: 5,
    priorityRank: "A" as const,
    thumbnailUrl: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&h=300&fit=crop",
    listedDate: "2026-05-05",
  },
  {
    propertyKey: "mock-008",
    scope: "published" as const,
    title: "山下公園前 2LDK プレミアムタワー",
    area: "kanagawa-yokohama",
    propertyType: "mansion",
    priceJpy: 150000000,
    layout: "2LDK",
    stationWalkMin: 4,
    priorityRank: "S" as const,
    thumbnailUrl: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop",
    listedDate: "2026-05-04",
  },
];

/**
 * 簡易的なRule-Based条件抽出（モック用）
 */
function extractConditionsFromMessage(message: string) {
  const condition: {
    keyword?: string;
    searchItems?: {
      area?: string[];
      priceJpyMax?: number;
      propertyType?: string[];
      stationWalkMax?: number;
    };
  } = {
    searchItems: {},
  };

  // エリア抽出
  const areas: string[] = [];
  if (message.includes("渋谷")) areas.push("tokyo-shibuya");
  if (message.includes("新宿")) areas.push("tokyo-shinjuku");
  if (message.includes("横浜")) areas.push("kanagawa-yokohama");
  if (message.includes("東京")) {
    areas.push("tokyo-shibuya", "tokyo-shinjuku");
  }
  if (areas.length > 0) {
    condition.searchItems!.area = [...new Set(areas)];
  }

  // 価格抽出（億単位）
  const priceOkuMatch = message.match(/(\d+(?:\.\d+)?)\s*億(円)?(以下|まで)?/);
  if (priceOkuMatch) {
    condition.searchItems!.priceJpyMax = parseFloat(priceOkuMatch[1]) * 100000000;
  } else {
    // 価格抽出（万単位）
    const priceManMatch = message.match(/(\d+)万(円)?(以下|まで)?/);
    if (priceManMatch) {
      condition.searchItems!.priceJpyMax = parseInt(priceManMatch[1], 10) * 10000;
    }
  }

  // 物件種別抽出
  if (message.includes("マンション")) {
    condition.searchItems!.propertyType = ["mansion"];
  } else if (message.includes("戸建て") || message.includes("一戸建て")) {
    condition.searchItems!.propertyType = ["house"];
  }

  // 駅徒歩抽出
  const walkMatch = message.match(/徒歩(\d+)分(以内)?/);
  if (walkMatch) {
    condition.searchItems!.stationWalkMax = parseInt(walkMatch[1], 10);
  }
  if (message.includes("駅近")) {
    condition.searchItems!.stationWalkMax = 5;
  }

  // 間取り抽出
  const layoutMatch = message.match(/([1-4])(LDK|DK|K)/i);
  if (layoutMatch) {
    condition.keyword = layoutMatch[0].toUpperCase();
  }

  return condition;
}

/**
 * 条件に基づいて物件をフィルタリング（モック用）
 */
function filterProperties(
  properties: typeof mockProperties,
  condition: ReturnType<typeof extractConditionsFromMessage>
) {
  return properties.filter((p) => {
    const items = condition.searchItems;

    // エリアフィルタ
    if (items?.area && items.area.length > 0) {
      if (!items.area.includes(p.area)) return false;
    }

    // 価格フィルタ
    if (items?.priceJpyMax && p.priceJpy > items.priceJpyMax) {
      return false;
    }

    // 物件種別フィルタ
    if (items?.propertyType && items.propertyType.length > 0) {
      if (!items.propertyType.includes(p.propertyType)) return false;
    }

    // 駅徒歩フィルタ
    if (items?.stationWalkMax && p.stationWalkMin > items.stationWalkMax) {
      return false;
    }

    // キーワードフィルタ（タイトルに含まれるか）
    if (condition.keyword && !p.title.includes(condition.keyword)) {
      return false;
    }

    return true;
  });
}

/**
 * レスポンスメッセージを生成（モック用）
 */
function generateReplyMessage(
  condition: ReturnType<typeof extractConditionsFromMessage>,
  resultCount: number
): string {
  const parts: string[] = [];

  if (condition.searchItems?.area) {
    const areaNames = condition.searchItems.area.map((a) => {
      const labels: Record<string, string> = {
        "tokyo-shibuya": "渋谷",
        "tokyo-shinjuku": "新宿",
        "kanagawa-yokohama": "横浜",
      };
      return labels[a] || a;
    });
    parts.push(areaNames.join("・") + "エリア");
  }

  if (condition.keyword) {
    parts.push(condition.keyword);
  }

  if (condition.searchItems?.priceJpyMax) {
    const priceMax = condition.searchItems.priceJpyMax;
    if (priceMax >= 100000000) {
      parts.push(`${priceMax / 100000000}億円以下`);
    } else {
      parts.push(`${priceMax / 10000}万円以下`);
    }
  }

  if (condition.searchItems?.stationWalkMax) {
    parts.push(`駅徒歩${condition.searchItems.stationWalkMax}分以内`);
  }

  const conditionText = parts.length > 0 ? parts.join("、") + "で検索しました。" : "検索しました。";

  if (resultCount === 0) {
    return `${conditionText}該当する物件が見つかりませんでした。条件を変更してお試しください。`;
  }

  return `${conditionText}${resultCount}件の物件が見つかりました。`;
}

/**
 * モック版のChatbot検索API
 * 実APIが未完成の間に使用
 */
export const chatbotMockApi = {
  search: async (request: ChatbotSearchRequest): Promise<ChatbotSearchResponseData> => {
    // ネットワーク遅延をシミュレート
    await new Promise((resolve) => setTimeout(resolve, 800));

    const { message } = request;

    // 条件が抽出できない場合
    if (message.trim().length < 2) {
      return {
        reply:
          "検索条件を教えてください。例えば「横浜駅近くで2LDK、1億以下」のように、エリア・間取り・価格などをお伝えください。",
        extractedCondition: null,
        extractionMethod: "none",
        llmUsed: false,
        searchResults: null,
        clarificationNeeded: true,
        clarificationQuestion: "どのエリア、価格帯、物件種別をお探しですか？",
      };
    }

    // 条件抽出
    const extracted = extractConditionsFromMessage(message);

    // フィルタリング
    const filtered = filterProperties(mockProperties, extracted);

    // レスポンス生成
    const reply = generateReplyMessage(extracted, filtered.length);

    return {
      reply,
      extractedCondition: {
        scope: "published",
        keyword: extracted.keyword,
        searchItems: extracted.searchItems,
        sortBy: "listedDate",
        orderBy: "desc",
        page: 0,
        size: 20,
      },
      extractionMethod: "rule_based",
      llmUsed: false,
      searchResults: {
        list: filtered,
        total: filtered.length,
      },
      clarificationNeeded: false,
      clarificationQuestion: null,
    };
  },
};
