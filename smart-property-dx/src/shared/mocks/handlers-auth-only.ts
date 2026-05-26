import { http, HttpResponse } from "msw";

/**
 * 認証のみモック用ハンドラー
 *
 * E2Eテストで実APIと接続しつつ、CAPTCHAによるログイン問題を回避するため
 * 認証関連エンドポイントのみをモックする。
 *
 * 使用方法:
 * - .env.local で VITE_MOCK_AUTH_ONLY=true を設定
 * - 物件登録、検索等は実APIに接続される
 */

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

function hasMockToken(request: Request) {
  return request.headers.get("Authorization") === `Bearer ${MOCK_TOKEN}`;
}

export const authOnlyHandlers = [
  // CAPTCHA取得 - 固定のcaptchaIdを返す
  http.get("/api/v1/auth/captcha", () => {
    return result({
      captchaKey: "test-captcha-key",
      captchaBase64: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    });
  }),

  // ログイン - captchaCode検証をスキップ
  http.post("/api/v1/auth/login", async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as {
      username?: string;
      password?: string;
      captchaKey?: string;
      captchaCode?: string;
    };

    // username/passwordのみ検証（CAPTCHA検証スキップ）
    if (body.username === "admin" && body.password === "123456") {
      return result({
        accessToken: MOCK_TOKEN,
        tokenType: "Bearer",
        expiresIn: 3600,
      });
    }

    return unauthorized("ユーザーIDまたはパスワードが正しくありません");
  }),

  // ユーザー情報取得 - モックトークンで認証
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

  // ログアウト
  http.post("/api/v1/auth/logout", () => result(null)),
];
