import { http, HttpResponse } from "msw";
import { mockProperties, mockPropertyDetails } from "@/shared/mocks/data/properties";

const MOCK_TOKEN = "mock-admin-token";

function result(data: unknown) {
  return HttpResponse.json({
    code: "00000",
    data,
  });
}

function unauthorized(message = "Unauthorized") {
  return HttpResponse.json(
    {
      errorCode: "401",
      message,
    },
    { status: 401 },
  );
}

function notFound(message = "Not found") {
  return HttpResponse.json(
    {
      errorCode: "LISTING_NOT_FOUND",
      message,
    },
    { status: 404 },
  );
}

function hasMockToken(request: Request) {
  return request.headers.get("Authorization") === `Bearer ${MOCK_TOKEN}`;
}

export const handlers = [
  http.post("/api/v1/auth/login", async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as { username?: string; password?: string };

    if (body.username === "admin" && body.password === "123456") {
      return result({
        accessToken: MOCK_TOKEN,
        tokenType: "Bearer",
        expiresIn: 3600,
      });
    }

    return unauthorized("ユーザーIDまたはパスワードが正しくありません");
  }),

  http.get("/api/v1/users/me", ({ request }) => {
    if (!hasMockToken(request)) {
      return unauthorized();
    }

    return result({
      userId: 1,
      username: "admin",
      displayName: "システム管理者",
      roles: ["admin"],
      permissions: ["*:*:*"],
    });
  }),

  http.post("/api/v1/auth/logout", () => result(null)),

  // LST-EMB-01: 画像Embedding生成API
  http.post("/api/v1/properties/embeddings", ({ request }) => {
    if (!hasMockToken(request)) {
      return unauthorized();
    }

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    return result({
      embeddingRef: `emb-mock-${Date.now()}`,
      flag: "main",
      dimension: 512,
      featureModel: "mobilenetv3_small",
      featureVersion: "v1",
      expiresAt,
    });
  }),

  // LST-QRY-01: 物件検索API
  http.post("/api/v1/properties/search", async ({ request }) => {
    if (!hasMockToken(request)) {
      return unauthorized();
    }

    const body = (await request.json().catch(() => ({}))) as {
      referenceAsset?: string;
      embeddingRef?: string;
      topK?: number;
    };

    // 類似検索の場合はsimilarityを追加
    const isImageSearch = !!(body.referenceAsset || body.embeddingRef);
    const propertiesWithSimilarity = isImageSearch
      ? mockProperties.map((p, i) => ({
          ...p,
          similarity: Math.max(0.5, 1 - i * 0.05),
          highlight: {
            note: "...<em>ペット可</em>、<em>角部屋</em>...",
          },
        }))
      : mockProperties;

    return result({
      records: propertiesWithSimilarity,
      total: propertiesWithSimilarity.length,
      pageNum: 0,
      pageSize: body.topK || 20,
    });
  }),

  // LST-LST-01: 物件詳細取得API
  http.get("/api/v1/properties/:propertyId", ({ request, params }) => {
    if (!hasMockToken(request)) {
      return unauthorized();
    }

    const propertyId = String(params.propertyId);
    const url = new URL(request.url);
    const scope = url.searchParams.get("scope") || "published";

    const detail = mockPropertyDetails.find(
      (item) => item.propertyKey === propertyId && item.scope === scope,
    );

    if (!detail) {
      return notFound("指定された物件が見つかりません");
    }

    return result(detail);
  }),

  // LST-AST-02: 小サムネイル署名URL取得API
  http.get("/api/v1/properties/:propertyId/assets/thumbnail/small", ({ request }) => {
    if (!hasMockToken(request)) {
      return unauthorized();
    }

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    return result({
      url: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400",
      expiresAt,
      mimeType: "image/jpeg",
      sizeBytes: 38421,
    });
  }),

  // LST-AST-03: 大サムネイル署名URL取得API
  http.get("/api/v1/properties/:propertyId/assets/thumbnail/large", ({ request }) => {
    if (!hasMockToken(request)) {
      return unauthorized();
    }

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    return result({
      url: "https://via.placeholder.com/400x300?text=Document+Preview",
      expiresAt,
      mimeType: "image/png",
      sizeBytes: 12345,
    });
  }),

  // LST-AST-01: 原本署名URL取得API
  http.get("/api/v1/properties/:propertyId/assets/original", ({ request }) => {
    if (!hasMockToken(request)) {
      return unauthorized();
    }

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    return result({
      url: "https://example.com/download/mock-file.pdf",
      expiresAt,
      mimeType: "application/pdf",
      sizeBytes: 1234567,
    });
  }),

  // LST-RVW-02: 誤登録破棄API
  http.post("/api/v1/properties/:propertyId/discard", ({ request }) => {
    if (!hasMockToken(request)) {
      return unauthorized();
    }

    return new HttpResponse(null, { status: 204 });
  }),
];
