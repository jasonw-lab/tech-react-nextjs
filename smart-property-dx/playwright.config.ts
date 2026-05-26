import { defineConfig, devices } from "@playwright/test";

const frontendPort = Number(process.env.VITE_PORT || 5173);
const frontendBaseUrl = `http://127.0.0.1:${Number.isFinite(frontendPort) ? frontendPort : 5173}`;

export default defineConfig({
  testDir: "./e2e",
  // Limit parallelism to avoid backend concurrency issues with captcha/login
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  // E2Eテスト開始前に skipLogin を有効化
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL: frontendBaseUrl,
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1",
    url: frontendBaseUrl,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
