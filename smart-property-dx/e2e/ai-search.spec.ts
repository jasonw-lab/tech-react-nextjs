import { expect, test } from "@playwright/test";

/**
 * Mock authentication APIs for E2E testing.
 */
async function setupAuthMocks(page: import("@playwright/test").Page) {
  // Mock captcha endpoint
  await page.route("**/api/v1/auth/captcha", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        code: "00000",
        data: {
          captchaKey: "test-captcha-key",
          captchaBase64:
            "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        },
      }),
    });
  });

  // Mock login endpoint
  await page.route("**/api/v1/auth/login", async (route) => {
    const body = await route.request().postDataJSON();
    if (body.username === "admin" && body.password === "123456") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          code: "00000",
          data: {
            accessToken: "mock-test-token",
            tokenType: "Bearer",
            expiresIn: 86400,
          },
        }),
      });
    } else {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({
          code: "A0001",
          msg: "ユーザー名またはパスワードが正しくありません",
        }),
      });
    }
  });

  // Mock /users/me endpoint
  await page.route("**/api/v1/users/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        code: "00000",
        data: {
          userId: 2,
          username: "admin",
          nickname: "システム管理者",
          avatar: null,
          roles: ["ADMIN"],
          perms: ["*"],
          canSwitchTenant: true,
        },
      }),
    });
  });
}

async function loginAsAdmin(page: import("@playwright/test").Page) {
  await setupAuthMocks(page);
  await page.goto("/login");
  await page.evaluate(() => localStorage.clear());
  await page.getByTestId("login-username-input").fill("admin");
  await page.getByTestId("login-password-input").fill("123456");
  await expect(page.getByTestId("login-captcha-image")).toBeVisible();
  await page.getByTestId("login-captcha-input").fill("123456");
  await page.getByTestId("login-submit-button").click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 10000 });
}

test.describe("AI Search Page", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("AI search menu is visible in navigation", async ({ page }) => {
    await page.goto("/dashboard");

    // AI検索メニューが表示されていることを確認
    await expect(page.getByTestId("nav-ai-search")).toBeVisible();
  });

  test("clicking AI search menu navigates to AI search page", async ({ page }) => {
    await page.goto("/dashboard");

    // AI検索メニューをクリック
    await page.getByTestId("nav-ai-search").click();

    // AI検索ページに遷移することを確認
    await expect(page).toHaveURL(/\/properties\/ai-search$/);
    await expect(page.getByTestId("ai-search-page")).toBeVisible();
  });

  test("AI search page displays chat panel without tabs", async ({ page }) => {
    await page.goto("/properties/ai-search");

    // AI検索ページが表示されることを確認
    await expect(page.getByTestId("ai-search-page")).toBeVisible();

    // チャットパネルが表示されることを確認
    await expect(page.getByTestId("chat-search-panel")).toBeVisible();

    // チャット入力欄が表示されることを確認
    await expect(page.getByTestId("chat-search-input")).toBeVisible();

    // 属性検索/全文検索/画像検索のタブが表示されないことを確認
    await expect(page.getByTestId("search-tab-attribute")).not.toBeVisible();
    await expect(page.getByTestId("search-tab-fulltext")).not.toBeVisible();
    await expect(page.getByTestId("search-tab-image")).not.toBeVisible();
  });

  test("AI search page is different from property search page", async ({ page }) => {
    // AI検索ページはタブなし
    await page.goto("/properties/ai-search");
    await expect(page.getByTestId("ai-search-page")).toBeVisible();
    await expect(page.getByTestId("search-tab-attribute")).not.toBeVisible();

    // 物件検索ページはタブあり
    await page.goto("/properties");
    await expect(page.getByTestId("property-search-page")).toBeVisible();
    await expect(page.getByTestId("search-tab-attribute")).toBeVisible();
  });
});

test.describe("AI Search Authentication", () => {
  test("redirects to login if not authenticated", async ({ page }) => {
    await page.goto("/login");
    await page.evaluate(() => localStorage.clear());

    await page.goto("/properties/ai-search");

    await expect(page).toHaveURL(/\/login\?next=%2Fproperties%2Fai-search$/);
    await expect(page.getByTestId("login-page")).toBeVisible();
  });
});

test.describe("AI Search Integration - Happy Path", () => {
  test.beforeEach(async ({ page }) => {
    await setupAuthMocks(page);
    await page.goto("/login");
    await page.evaluate(() => localStorage.clear());
    await page.getByTestId("login-username-input").fill("admin");
    await page.getByTestId("login-password-input").fill("123456");
    await page.getByTestId("login-captcha-input").fill("123456");
    await page.getByTestId("login-submit-button").click();
    await expect(page).toHaveURL(/\/dashboard$/, { timeout: 10000 });
  });

  test("search with natural language returns results and displays them", async ({ page }) => {
    // 1. AI検索ページへ遷移
    await page.goto("/properties/ai-search");
    await expect(page.getByTestId("ai-search-page")).toBeVisible();
    await expect(page.getByTestId("chat-search-panel")).toBeVisible();
    await expect(page.getByTestId("chat-search-input")).toBeVisible();

    // 2. 検索文を入力（デモデータに合致するクエリを使用）
    // デモデータは渋谷エリアのマンションを含む
    const searchQuery = "渋谷でマンションを探して";
    await page.getByTestId("chat-search-input").fill(searchQuery);

    // 3. 送信ボタンをクリック
    await page.getByTestId("chat-search-send-button").click();

    // 4. ローディング状態が表示されることを確認（オプション）
    // await expect(page.getByTestId("chat-search-loading")).toBeVisible();

    // 5. アシスタントメッセージが表示されるまで待機
    await expect(page.getByTestId("chat-search-assistant-message").first()).toBeVisible({ timeout: 10000 });

    // 6. 検索結果が1件以上表示されることを確認
    await expect(page.getByTestId("property-result-list")).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId("search-results-count")).toBeVisible();

    // 7. 物件グリッドに物件が表示されていることを確認
    await expect(page.getByTestId("property-grid")).toBeVisible();
    await expect(page.getByTestId("property-card").first()).toBeVisible();

    // 8. ユーザーメッセージがチャット履歴に表示されていることを確認
    await expect(page.getByTestId("chat-search-user-message").first()).toContainText(searchQuery);
  });

  test("横浜駅近くで2LDK 1億以下 returns 2 results", async ({ page }) => {
    await page.goto("/properties/ai-search");
    await expect(page.getByTestId("ai-search-page")).toBeVisible();

    const searchQuery = "横浜駅近くで2LDK, 価格は1億以下";
    await page.getByTestId("chat-search-input").fill(searchQuery);
    await page.getByTestId("chat-search-send-button").click();

    await expect(page.getByTestId("chat-search-assistant-message").first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId("property-result-list")).toBeVisible({ timeout: 10000 });

    // 検索結果が2件であることを確認
    await expect(page.getByTestId("search-results-count")).toContainText("2");
    await expect(page.getByTestId("property-card")).toHaveCount(2);
  });

  test("横浜駅近くで2LDK 2億以下 returns 3 results", async ({ page }) => {
    await page.goto("/properties/ai-search");
    await expect(page.getByTestId("ai-search-page")).toBeVisible();

    const searchQuery = "横浜駅近くで2LDK, 価格は2億以下";
    await page.getByTestId("chat-search-input").fill(searchQuery);
    await page.getByTestId("chat-search-send-button").click();

    await expect(page.getByTestId("chat-search-assistant-message").first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId("property-result-list")).toBeVisible({ timeout: 10000 });

    // 検索結果が3件であることを確認
    await expect(page.getByTestId("search-results-count")).toContainText("3");
    await expect(page.getByTestId("property-card")).toHaveCount(3);
  });

  test("横浜駅近くで戸建て 3億以下 returns 1 result", async ({ page }) => {
    await page.goto("/properties/ai-search");
    await expect(page.getByTestId("ai-search-page")).toBeVisible();

    const searchQuery = "横浜駅近くで戸建て、価格3億以下";
    await page.getByTestId("chat-search-input").fill(searchQuery);
    await page.getByTestId("chat-search-send-button").click();

    await expect(page.getByTestId("chat-search-assistant-message").first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId("property-result-list")).toBeVisible({ timeout: 10000 });

    // 検索結果が1件であることを確認
    await expect(page.getByTestId("search-results-count")).toContainText("1");
    await expect(page.getByTestId("property-card")).toHaveCount(1);
  });
});
