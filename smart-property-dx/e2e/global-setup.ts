/**
 * Playwright グローバルセットアップ
 *
 * E2Eテスト開始前に実行され、バックエンドの skipLogin を有効化する。
 * これにより認証なしで全APIにアクセス可能になる。
 *
 * 参照: docs/design/api/SYS-TEST-01-テスト設定.md
 */

import type { FullConfig } from "@playwright/test";

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:8000";

export default async function globalSetup(_config: FullConfig) {
  console.log("\n[E2E Setup] Enabling skipLogin mode...");

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/system/test-config`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        skipLogin: true,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to enable skipLogin: ${response.status} ${text}`);
    }

    const result = await response.json();
    console.log("[E2E Setup] skipLogin enabled:", result.data);
  } catch (error) {
    console.error("[E2E Setup] Failed to enable skipLogin:", error);
    console.error("[E2E Setup] Make sure the backend is running at", API_BASE_URL);
    throw error;
  }
}
