import { expect, test } from "@playwright/test";

test("login without mock - real API test", async ({ page }) => {
  // Clear any previous session
  await page.goto("/login");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  
  // Fill and submit login form
  await page.getByTestId("login-username-input").fill("admin");
  await page.getByTestId("login-password-input").fill("123456");
  await expect(page.getByTestId("login-captcha-image")).toBeVisible();
  await page.getByTestId("login-captcha-input").fill("123456");
  await page.getByTestId("login-submit-button").click();
  
  // Wait and check result
  await page.waitForTimeout(5000);
  
  const url = page.url();
  console.log("Final URL:", url);
  
  // Expect to be on dashboard
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
});
