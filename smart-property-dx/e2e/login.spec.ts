import { expect, test } from "@playwright/test";

/**
 * Helper to fill login form with captcha.
 * Note: Backend with DEBUG_MODE=true skips captcha validation.
 * The captcha field is still required in the form, so we fill it with a dummy value.
 */
async function fillLoginForm(
  page: import("@playwright/test").Page,
  username: string,
  password: string,
  captchaCode = "123456",
) {
  await page.getByTestId("login-username-input").fill(username);
  await page.getByTestId("login-password-input").fill(password);
  // Wait for captcha image to be visible (indicates API responded)
  await expect(page.getByTestId("login-captcha-image")).toBeVisible();
  await page.getByTestId("login-captcha-input").fill(captchaCode);
}

/**
 * Mock /users/me API to work around backend tenant configuration issue.
 * This intercepts the /users/me endpoint and returns mock user data.
 */
async function mockUsersMe(page: import("@playwright/test").Page) {
  await page.route("**/api/v1/users/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        code: "00000",
        data: {
          userId: 2,
          username: "admin",
          nickname: "系统管理员",
          avatar: null,
          roles: ["ADMIN"],
          perms: ["*"],
          canSwitchTenant: true,
        },
        msg: "成功",
      }),
    });
  });
}

test.describe("Login Flow", () => {
  test.beforeEach(async ({ page }) => {
    // Mock /users/me to work around backend tenant config issue
    // Must be set up BEFORE navigating to the page
    await mockUsersMe(page);
    // Clear localStorage to start fresh
    await page.goto("/login");
    await page.evaluate(() => localStorage.clear());
  });

  test("displays login form elements", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByTestId("login-page")).toBeVisible();
    await expect(page.getByTestId("login-username-input")).toBeVisible();
    await expect(page.getByTestId("login-password-input")).toBeVisible();
    await expect(page.getByTestId("login-captcha-input")).toBeVisible();
    await expect(page.getByTestId("login-captcha-image")).toBeVisible();
    await expect(page.getByTestId("login-submit-button")).toBeVisible();
  });

  test("successful login redirects to dashboard", async ({ page }) => {
    // beforeEach already navigated to /login
    await fillLoginForm(page, "admin", "123456");
    await page.getByTestId("login-submit-button").click();

    // Wait for navigation to dashboard
    await expect(page).toHaveURL(/\/dashboard$/, { timeout: 10000 });
    await expect(page.getByTestId("dashboard-page")).toBeVisible();
  });

  test("successful login with redirect preserves next param", async ({ page }) => {
    // Navigate to login with next param (beforeEach goes to plain /login)
    await page.goto("/login?next=%2Fproperties");

    await fillLoginForm(page, "admin", "123456");
    await page.getByTestId("login-submit-button").click();

    // Wait for navigation to properties (the next param)
    await expect(page).toHaveURL(/\/properties$/, { timeout: 10000 });
    await expect(page.getByTestId("property-search-page")).toBeVisible();
  });

  test("failed login shows error message", async ({ page }) => {
    await page.goto("/login");

    await fillLoginForm(page, "invalid-user", "wrong-password");
    await page.getByTestId("login-submit-button").click();

    // Wait for error message
    await expect(page.getByTestId("login-error-message")).toBeVisible({ timeout: 10000 });
    // Should stay on login page
    await expect(page).toHaveURL(/\/login$/);
  });

  test("password visibility toggle works", async ({ page }) => {
    await page.goto("/login");

    const passwordInput = page.getByTestId("login-password-input");
    await passwordInput.fill("test-password");

    // Initially password should be hidden
    await expect(passwordInput).toHaveAttribute("type", "password");

    // Click toggle button (the eye icon button)
    await page.getByRole("button", { name: /パスワードを表示|Show password/i }).click();

    // Password should now be visible
    await expect(passwordInput).toHaveAttribute("type", "text");

    // Click again to hide
    await page.getByRole("button", { name: /パスワードを隠す|Hide password/i }).click();

    // Password should be hidden again
    await expect(passwordInput).toHaveAttribute("type", "password");
  });

  test("captcha image can be refreshed", async ({ page }) => {
    await page.goto("/login");

    // Wait for initial captcha to load
    await expect(page.getByTestId("login-captcha-image")).toBeVisible();

    // Click on captcha image to refresh
    await page.getByTestId("login-captcha-image").click();

    // The captcha should still be visible after refresh
    await expect(page.getByTestId("login-captcha-image")).toBeVisible();
  });
});

test.describe("Authentication Guard", () => {
  test("unauthenticated user is redirected to login", async ({ page }) => {
    // Clear any stored tokens
    await page.goto("/login");
    await page.evaluate(() => localStorage.clear());

    // Try to access protected route
    await page.goto("/dashboard");

    // Should be redirected to login with next param
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
    await expect(page.getByTestId("login-page")).toBeVisible();
  });

  test("unauthenticated user trying to access properties is redirected", async ({ page }) => {
    await page.goto("/login");
    await page.evaluate(() => localStorage.clear());

    await page.goto("/properties");

    await expect(page).toHaveURL(/\/login\?next=%2Fproperties$/);
    await expect(page.getByTestId("login-page")).toBeVisible();
  });
});

test.describe("Logout Flow", () => {
  test.beforeEach(async ({ page }) => {
    // Mock /users/me BEFORE any navigation
    await mockUsersMe(page);
    // Login first
    await page.goto("/login");
    await page.evaluate(() => localStorage.clear());
    await fillLoginForm(page, "admin", "123456");
    await page.getByTestId("login-submit-button").click();
    await expect(page).toHaveURL(/\/dashboard$/, { timeout: 10000 });
    await expect(page.getByTestId("dashboard-page")).toBeVisible();
  });

  test("logout clears session and redirects to login", async ({ page }) => {
    // Click logout button
    await page.getByRole("button", { name: /ログアウト|Sign Out/i }).click();

    // Should be redirected to login (may have next param)
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByTestId("login-page")).toBeVisible();
  });

  test("after logout, accessing protected route redirects to login", async ({ page }) => {
    // Logout
    await page.getByRole("button", { name: /ログアウト|Sign Out/i }).click();
    await expect(page).toHaveURL(/\/login/);

    // Try to access protected route
    await page.goto("/dashboard");

    // Should be redirected to login
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
    await expect(page.getByTestId("login-page")).toBeVisible();
  });

  test("after logout, token is removed from localStorage", async ({ page }) => {
    // Verify token exists before logout
    const tokenBefore = await page.evaluate(() => localStorage.getItem("smart-property-search.token"));
    expect(tokenBefore).toBeTruthy();

    // Logout
    await page.getByRole("button", { name: /ログアウト|Sign Out/i }).click();
    await expect(page).toHaveURL(/\/login/);

    // Verify token is removed
    const tokenAfter = await page.evaluate(() => localStorage.getItem("smart-property-search.token"));
    expect(tokenAfter).toBeNull();
  });
});

test.describe("Current User Display", () => {
  test("displays current user info after login", async ({ page }) => {
    // Mock /users/me to work around backend tenant config issue
    await mockUsersMe(page);
    await page.goto("/login");
    await page.evaluate(() => localStorage.clear());
    await fillLoginForm(page, "admin", "123456");
    await page.getByTestId("login-submit-button").click();
    await expect(page).toHaveURL(/\/dashboard$/, { timeout: 10000 });

    // User info should be displayed in header
    await expect(page.getByTestId("current-user")).toBeVisible();
  });
});
