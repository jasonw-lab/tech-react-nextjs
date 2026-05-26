import { expect, test } from "@playwright/test";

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

// v2.0.0: 統一エンドポイント用 mock レスポンス
const mockSimilarResponseProperty = {
  code: "00000",
  data: {
    reference: {
      type: "property",
      propertyKey: "ab12cd34-ef56-gh78-ij90-kl12mn34op56",
      imageId: null,
      demoRef: null,
      thumbnailUrl: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400",
      title: "渋谷マンション 3LDK",
      area: "tokyo-shibuya",
    },
    total: 3,
    list: [
      {
        propertyKey: "00000000-0000-4000-8000-000000000001",
        scope: "published",
        title: "目黒タワー 2LDK",
        area: "tokyo-meguro",
        propertyType: "mansion",
        priceJpy: 62000000,
        stationWalkMin: 5,
        priorityRank: "A",
        thumbnailUrl: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400",
        similarity: 0.94,
      },
      {
        propertyKey: "00000000-0000-4000-8000-000000000002",
        scope: "published",
        title: "新宿レジデンス 3LDK",
        area: "tokyo-shinjuku",
        propertyType: "mansion",
        priceJpy: 72000000,
        stationWalkMin: 3,
        priorityRank: "S",
        thumbnailUrl: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400",
        similarity: 0.91,
      },
      {
        propertyKey: "00000000-0000-4000-8000-000000000003",
        scope: "published",
        title: "渋谷コーポ 2LDK",
        area: "tokyo-shibuya",
        propertyType: "mansion",
        priceJpy: 45000000,
        stationWalkMin: 8,
        priorityRank: "B",
        thumbnailUrl: null,
        similarity: 0.88,
      },
    ],
  },
};

// DEMO 検索用 mock レスポンス
const mockSimilarResponseDemo = {
  code: "00000",
  data: {
    reference: {
      type: "demo",
      propertyKey: null,
      imageId: null,
      demoRef: "demo-highrise-001",
      thumbnailUrl: "/api/v1/demo/images/demo-highrise-001.jpg",
      title: "高層マンション外観（DEMO）",
      area: null,
    },
    total: 3,
    list: mockSimilarResponseProperty.data.list,
  },
};

test.describe("Similar Search Page", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("displays prompt when no search origin is provided", async ({ page }) => {
    await page.goto("/properties/similar");

    await expect(page.getByTestId("similar-search-page")).toBeVisible();
    await expect(page.getByText("基準物件を選択してください")).toBeVisible();
  });

  test("displays similar properties grid with propertyId", async ({ page }) => {
    // Mock the similar search API (v2.0.0 統一エンドポイント)
    await page.route("**/api/v1/properties/similar*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockSimilarResponseProperty),
      });
    });

    await page.goto("/properties/similar?propertyId=ab12cd34-ef56-gh78-ij90-kl12mn34op56");

    await expect(page.getByTestId("similar-search-page")).toBeVisible();
    await expect(page.getByTestId("reference-property-card")).toBeVisible();
    await expect(page.getByTestId("similar-results-grid")).toBeVisible();

    // Check similarity badges are displayed
    const similarityBadges = page.getByTestId("similarity-badge");
    await expect(similarityBadges.first()).toContainText("%");
  });

  test("displays similar properties grid with demoRef", async ({ page }) => {
    await page.route("**/api/v1/properties/similar*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockSimilarResponseDemo),
      });
    });

    await page.goto("/properties/similar?demoRef=demo-highrise-001");

    await expect(page.getByTestId("similar-search-page")).toBeVisible();
    await expect(page.getByTestId("reference-property-card")).toBeVisible();
    await expect(page.getByTestId("similar-results-grid")).toBeVisible();
  });

  test("displays search complete badge and result count", async ({ page }) => {
    await page.route("**/api/v1/properties/similar*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockSimilarResponseProperty),
      });
    });

    await page.goto("/properties/similar?propertyId=ab12cd34-ef56-gh78-ij90-kl12mn34op56");

    await expect(page.getByTestId("search-complete-badge")).toBeVisible();
    await expect(page.getByTestId("result-count")).toContainText("3");
  });

  test("limit selector changes results count", async ({ page }) => {
    await page.route("**/api/v1/properties/similar*", async (route) => {
      const url = new URL(route.request().url());
      const limit = url.searchParams.get("limit") || "20";
      const response = {
        ...mockSimilarResponseProperty,
        data: {
          ...mockSimilarResponseProperty.data,
          total: Number(limit) < 20 ? Number(limit) : 3,
        },
      };
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(response),
      });
    });

    await page.goto("/properties/similar?propertyId=ab12cd34-ef56-gh78-ij90-kl12mn34op56");

    await expect(page.getByTestId("limit-selector")).toBeVisible();

    // Click 10 button
    await page.getByTestId("limit-selector").getByText("10").click();

    // URL should update
    await expect(page).toHaveURL(/limit=10/);
  });

  test("displays empty state when no results", async ({ page }) => {
    await page.route("**/api/v1/properties/similar*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          code: "00000",
          data: {
            reference: mockSimilarResponseProperty.data.reference,
            total: 0,
            list: [],
          },
        }),
      });
    });

    await page.goto("/properties/similar?propertyId=ab12cd34-ef56-gh78-ij90-kl12mn34op56");

    await expect(page.getByTestId("similar-search-empty")).toBeVisible();
  });

  test("displays vector not ready error", async ({ page }) => {
    await page.route("**/api/v1/properties/similar*", async (route) => {
      await route.fulfill({
        status: 422,
        contentType: "application/json",
        body: JSON.stringify({
          code: "VECTOR_NOT_READY",
          msg: "物件画像の特徴量が生成されていません",
        }),
      });
    });

    await page.goto("/properties/similar?propertyId=ab12cd34-ef56-gh78-ij90-kl12mn34op56");

    await expect(page.getByTestId("similar-search-vector-not-ready")).toBeVisible();
  });

  test("displays not found error for propertyId", async ({ page }) => {
    await page.route("**/api/v1/properties/similar*", async (route) => {
      await route.fulfill({
        status: 404,
        contentType: "application/json",
        body: JSON.stringify({
          code: "LISTING_NOT_FOUND",
          msg: "指定された物件が見つかりません",
        }),
      });
    });

    await page.goto("/properties/similar?propertyId=invalid-key");

    await expect(page.getByTestId("similar-search-error")).toBeVisible();
  });

  test("displays error for invalid demoRef", async ({ page }) => {
    await page.route("**/api/v1/properties/similar*", async (route) => {
      await route.fulfill({
        status: 404,
        contentType: "application/json",
        body: JSON.stringify({
          code: "DEMO_REF_NOT_FOUND",
          msg: "指定されたDEMO画像が見つかりません",
        }),
      });
    });

    await page.goto("/properties/similar?demoRef=demo-invalid");

    await expect(page.getByTestId("similar-search-error")).toBeVisible();
  });

  test("reload button triggers new search", async ({ page }) => {
    let callCount = 0;
    await page.route("**/api/v1/properties/similar*", async (route) => {
      callCount++;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockSimilarResponseProperty),
      });
    });

    await page.goto("/properties/similar?propertyId=ab12cd34-ef56-gh78-ij90-kl12mn34op56");
    await expect(page.getByTestId("similar-results-grid")).toBeVisible();

    const initialCallCount = callCount;

    // Click reload button
    await page.getByTestId("reload-button").click();

    // Wait for new API call
    await page.waitForTimeout(500);
    expect(callCount).toBeGreaterThan(initialCallCount);
  });

  test("clicking similar property card navigates to detail page", async ({ page }) => {
    await page.route("**/api/v1/properties/similar*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockSimilarResponseProperty),
      });
    });

    // Mock property detail for navigation target
    await page.route("**/api/v1/properties/00000000-0000-4000-8000-000000000001*", async (route) => {
      if (route.request().url().includes("/similar")) {
        await route.continue();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          code: "00000",
          data: {
            propertyKey: "00000000-0000-4000-8000-000000000001",
            scope: "published",
            version: 1,
            registeredAt: "2026-03-10T09:00:00+09:00",
            updatedAt: "2026-04-26T10:30:00+09:00",
            registrant: { userId: "USR-0123", displayName: "田中" },
            meta: {
              area: "tokyo-meguro",
              address: "東京都目黒区xxx 1-2-3",
              propertyType: "mansion",
              priceJpy: 62000000,
              layout: "2LDK",
              areaSqm: 75.5,
              stationWalkMin: 5,
              builtYearMonth: "2022-06",
              listedDate: "2026-04-20",
              priorityRank: "A",
            },
            assets: [],
            documents: [],
            review: null,
            auditSummary: { totalEntries: 3 },
            permissions: {
              canViewReviewMemo: true,
              canEditReviewMemo: false,
              canViewSensitiveDocs: true,
              canDownloadRaw: true,
              canDeleteDraft: false,
              canResubmit: false,
            },
          },
        }),
      });
    });

    await page.goto("/properties/similar?propertyId=ab12cd34-ef56-gh78-ij90-kl12mn34op56");
    await expect(page.getByTestId("similar-results-grid")).toBeVisible();

    // Click the first similar property card
    await page.getByTestId("similar-property-card").first().click();

    // Should navigate to detail page
    await expect(page).toHaveURL(/\/properties\/00000000-0000-4000-8000-000000000001/);
  });

  test("filter panel is visible", async ({ page }) => {
    await page.route("**/api/v1/properties/similar*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockSimilarResponseProperty),
      });
    });

    await page.goto("/properties/similar?propertyId=ab12cd34-ef56-gh78-ij90-kl12mn34op56");

    await expect(page.getByTestId("filter-panel")).toBeVisible();
    await expect(page.getByTestId("property-type-filter")).toBeVisible();
    await expect(page.getByTestId("similarity-slider")).toBeVisible();
    await expect(page.getByTestId("clear-filters-button")).toBeVisible();
  });
});

test.describe("Image Search Popup", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("opens image search popup when button is clicked", async ({ page }) => {
    await page.goto("/properties/similar");

    // Click image search button
    await page.getByTestId("image-search-button").click();

    // Popup should be visible
    await expect(page.getByTestId("image-search-popup")).toBeVisible();
    await expect(page.getByTestId("demo-image-grid")).toBeVisible();
  });

  test("displays DEMO sample images in popup", async ({ page }) => {
    await page.goto("/properties/similar");
    await page.getByTestId("image-search-button").click();

    // Check DEMO images are displayed
    const demoCards = page.getByTestId("demo-image-card");
    await expect(demoCards).toHaveCount(3);
  });

  test("can select DEMO image and trigger search", async ({ page }) => {
    await page.route("**/api/v1/properties/similar*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockSimilarResponseDemo),
      });
    });

    await page.goto("/properties/similar");
    await page.getByTestId("image-search-button").click();

    // Select first DEMO image
    await page.getByTestId("demo-image-card").first().click();

    // Click search button
    await page.getByTestId("search-submit-button").click();

    // Popup should close and URL should update
    await expect(page.getByTestId("image-search-popup")).not.toBeVisible();
    await expect(page).toHaveURL(/demoRef=demo-highrise-001/);
  });

  test("close button closes popup", async ({ page }) => {
    await page.goto("/properties/similar");
    await page.getByTestId("image-search-button").click();

    await expect(page.getByTestId("image-search-popup")).toBeVisible();

    // Click close button
    await page.getByTestId("popup-close-button").click();

    await expect(page.getByTestId("image-search-popup")).not.toBeVisible();
  });

  test("search button is disabled when no image selected", async ({ page }) => {
    await page.goto("/properties/similar");
    await page.getByTestId("image-search-button").click();

    // Search button should be disabled initially
    await expect(page.getByTestId("search-submit-button")).toBeDisabled();

    // Select an image
    await page.getByTestId("demo-image-card").first().click();

    // Search button should be enabled
    await expect(page.getByTestId("search-submit-button")).not.toBeDisabled();
  });
});

test.describe("Similar Search Authentication", () => {
  test("redirects to login if not authenticated", async ({ page }) => {
    // Setup auth mocks to allow the page to load
    await setupAuthMocks(page);
    await page.goto("/login");
    await page.evaluate(() => localStorage.clear());

    await page.goto("/properties/similar");

    await expect(page).toHaveURL(/\/login\?next=%2Fproperties%2Fsimilar$/);
    await expect(page.getByTestId("login-page")).toBeVisible();
  });
});
