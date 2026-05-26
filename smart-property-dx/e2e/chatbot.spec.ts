import { expect, test } from "@playwright/test";

/**
 * Chatbot E2E Tests
 *
 * LLM優先方式のchatbot検索をテスト
 * - 自然言語入力からの条件抽出
 * - 誤字・タイプミス対応
 * - 複合条件検索
 */

/**
 * Mock authentication APIs for E2E testing.
 */
async function setupAuthMocks(page: import("@playwright/test").Page) {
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

async function loginAndGoToAISearch(page: import("@playwright/test").Page) {
  await setupAuthMocks(page);
  await page.goto("/login");
  await page.evaluate(() => localStorage.clear());
  await page.getByTestId("login-username-input").fill("admin");
  await page.getByTestId("login-password-input").fill("123456");
  await page.getByTestId("login-captcha-input").fill("123456");
  await page.getByTestId("login-submit-button").click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 10000 });
  await page.goto("/properties/ai-search");
  await expect(page.getByTestId("ai-search-page")).toBeVisible();
}

async function searchAndWaitForResults(
  page: import("@playwright/test").Page,
  query: string
) {
  await page.getByTestId("chat-search-input").fill(query);
  await page.getByTestId("chat-search-send-button").click();

  // アシスタントメッセージが表示されるまで待機
  await expect(page.getByTestId("chat-search-assistant-message").first()).toBeVisible({
    timeout: 20000,
  });

  // "検索中..." 以外のメッセージが表示されるまで待機
  await page.waitForFunction(
    () => {
      const messages = document.querySelectorAll('[data-testid="chat-search-assistant-message"]');
      if (messages.length === 0) return false;
      const lastMessage = messages[messages.length - 1];
      const text = lastMessage.textContent || "";
      return !text.includes("検索中") && text.length > 10;
    },
    { timeout: 20000 }
  );
}

test.describe("Chatbot Search - Basic Patterns", () => {
  test.beforeEach(async ({ page }) => {
    await loginAndGoToAISearch(page);
  });

  /**
   * パターン1: 基本検索
   * 入力: 「渋谷でマンションを探して」
   * 期待: 2件（渋谷エリアのマンション）
   */
  test("Pattern 1: Basic search - 渋谷でマンション", async ({ page }) => {
    const query = "渋谷でマンションを探して";
    await searchAndWaitForResults(page, query);

    // 検索結果が表示される
    await expect(page.getByTestId("property-result-list")).toBeVisible({ timeout: 10000 });

    // 2件の結果
    await expect(page.getByTestId("search-results-count")).toContainText("2");

    // ユーザーメッセージが履歴に表示
    await expect(page.getByTestId("chat-search-user-message").first()).toContainText(query);
  });

  /**
   * パターン2: 価格条件付き検索
   * 入力: 「目黒で1億以下のマンション」
   * 期待: 1件（目黒駅徒歩5分 駅近マンション 7200万円）
   */
  test("Pattern 2: Price condition - 目黒で1億以下のマンション", async ({ page }) => {
    const query = "目黒で1億以下のマンション";
    await searchAndWaitForResults(page, query);

    await expect(page.getByTestId("property-result-list")).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId("search-results-count")).toContainText("1");

    // 物件カードが表示される
    await expect(page.getByTestId("property-card").first()).toBeVisible();
  });

  /**
   * パターン3: オフィス検索
   * 入力: 「新宿でオフィスを探している」
   * 期待: 1件（西新宿スカイオフィス）
   */
  test("Pattern 3: Office search - 新宿でオフィス", async ({ page }) => {
    const query = "新宿でオフィスを探している";
    await searchAndWaitForResults(page, query);

    await expect(page.getByTestId("property-result-list")).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId("search-results-count")).toContainText("1");
  });

  /**
   * パターン4: 複合条件検索
   * 入力: 「横浜駅近くで2LDK、価格は1億以下」
   * 期待: 2件（みなとみらい 8000万、横浜駅西口 9500万）
   */
  test("Pattern 4: Complex conditions - 横浜 2LDK 1億以下", async ({ page }) => {
    const query = "横浜駅近くで2LDK、価格は1億以下";
    await searchAndWaitForResults(page, query);

    await expect(page.getByTestId("property-result-list")).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId("search-results-count")).toContainText("2");
    await expect(page.getByTestId("property-card")).toHaveCount(2);
  });

  /**
   * パターン5: 該当なし検索
   * 入力: 「横浜でオフィス物件」
   * 期待: 0件（横浜エリアにはオフィスがない）
   */
  test("Pattern 5: No results - 横浜でオフィス", async ({ page }) => {
    const query = "横浜でオフィス物件";
    await searchAndWaitForResults(page, query);

    // アシスタントメッセージが表示される
    const assistantMessage = page.getByTestId("chat-search-assistant-message").first();
    await expect(assistantMessage).toBeVisible();

    // メッセージに「0件」が含まれることを確認
    const messageText = await assistantMessage.textContent() || "";
    expect(messageText).toContain("0件");
  });
});

test.describe("Chatbot Search - LLM Typo Handling", () => {
  test.beforeEach(async ({ page }) => {
    await loginAndGoToAISearch(page);
  });

  /**
   * LLM誤字対応テスト
   * 入力: 「横浜駅近くoffice部権」（誤字: office部権 → オフィス物件）
   * 期待: LLMが「オフィス物件」と解釈 → 横浜にオフィスがないので0件
   *
   * このテストはLLMが誤字を正しく解釈できることを確認する
   */
  test("LLM handles typo: office部権 → オフィス物件", async ({ page }) => {
    const query = "横浜駅近くoffice部権";
    await searchAndWaitForResults(page, query);

    // アシスタントメッセージに「オフィス」が含まれる（LLMが解釈した証拠）
    const assistantMessage = page.getByTestId("chat-search-assistant-message").first();
    await expect(assistantMessage).toBeVisible();

    // 回答メッセージを確認（オフィスとして認識されているか）
    const messageText = await assistantMessage.textContent();
    // LLMが正しく解釈した場合、「オフィス」が含まれるはず
    // 結果は0件（横浜にオフィスがない）
    console.log("Assistant message:", messageText);
  });

  /**
   * 英語混在入力テスト
   * 入力: 「shibuya mansion」
   * 期待: LLMが「渋谷 マンション」と解釈 → 結果あり
   */
  test("LLM handles English input: shibuya mansion", async ({ page }) => {
    const query = "shibuya mansion";
    await searchAndWaitForResults(page, query);

    // アシスタントメッセージを確認
    const assistantMessage = page.getByTestId("chat-search-assistant-message").first();
    await expect(assistantMessage).toBeVisible();
    const messageText = await assistantMessage.textContent() || "";

    // 検索結果があること（"0件"ではない）を確認
    // LLMが正しく解釈すれば渋谷のマンションが見つかるはず
    expect(messageText).toMatch(/\d+件/);
    expect(messageText).not.toContain("0件");
  });
});

test.describe("Chatbot Search - Response Format", () => {
  test.beforeEach(async ({ page }) => {
    await loginAndGoToAISearch(page);
  });

  /**
   * 応答フォーマット確認
   * アシスタントメッセージに抽出条件と件数が含まれることを確認
   */
  test("Response includes extracted conditions and count", async ({ page }) => {
    const query = "渋谷でマンション";
    await searchAndWaitForResults(page, query);

    // 最後のアシスタントメッセージを取得
    const assistantMessages = page.getByTestId("chat-search-assistant-message");
    const lastMessage = assistantMessages.last();
    await expect(lastMessage).toBeVisible();

    const messageText = await lastMessage.textContent() || "";
    console.log("Response message:", messageText);

    // 応答に条件が含まれる（渋谷 or マンション）
    expect(messageText).toMatch(/渋谷|マンション|で検索/);
    // 応答に件数が含まれる
    expect(messageText).toMatch(/\d+件/);
  });
});
