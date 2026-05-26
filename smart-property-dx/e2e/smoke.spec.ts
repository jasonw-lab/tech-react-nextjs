import { expect, test } from "@playwright/test";

test("shows the login route", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByTestId("login-page")).toBeVisible();
  await expect(page.getByTestId("login-submit-button")).toBeVisible();
});

test("redirects protected routes to login", async ({ page }) => {
  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
  await expect(page.getByTestId("login-page")).toBeVisible();
});
