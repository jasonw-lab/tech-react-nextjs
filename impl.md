# impl.md：Tech Lead 設計ポイント サンプル実装コード

## 1. Prettier

### `.prettierrc`

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

### `.prettierignore`

```
node_modules
.next
.e2e/playwright-report
test-results
pnpm-lock.yaml
```

### `package.json` スクリプト追加

```json
"format": "prettier --write .",
"format:check": "prettier --check ."
```

---

## 2. husky + lint-staged

### `package.json` スクリプト追加

```json
"prepare": "husky"
```

### `package.json` lint-staged 設定

```json
"lint-staged": {
  "*.{ts,tsx,js,jsx}": [
    "eslint --fix",
    "prettier --write"
  ]
}
```

### `.husky/pre-commit`

```bash
#!/bin/sh
npx lint-staged
```

---

## 3. commitlint

### `commitlint.config.js`

```js
module.exports = {
  extends: ['@commitlint/config-conventional'],
};
```

### `.husky/commit-msg`

```bash
#!/bin/sh
npx --no-install commitlint --edit "$1"
```

### インストールコマンド

```bash
pnpm add -D @commitlint/config-conventional @commitlint/cli
```

---

## 4. 依存関係脆弱性対応

### `package.json` スクリプト追加

```json
"audit": "pnpm audit",
"audit:fix": "pnpm audit --fix"
```

### `.github/dependabot.yml`

```yaml
version: 2
updates:
  - package-ecosystem: 'npm'
    directory: '/'
    schedule:
      interval: 'weekly'
    open-pull-requests-limit: 10
```

---

## 5. Playwright Coverage

### `playwright.config.ts` 追記

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  // ... existing config
  use: {
    // ... existing use
    collectCoverage: true,
    coverageOptions: {
      thresholds: {
        statements: 50,
        branches: 40,
        functions: 40,
        lines: 50,
      },
    },
  },
});
```

### カバレッジレポート用スクリプト

```json
"test:e2e:coverage": "playwright test --reporter=html,json,coverage"
```

---

## 6. Visual Regression Test

### E2E spec 内スクリーンショットアサーション例

```ts
import { test, expect } from '@playwright/test';

test('dashboard visual regression', async ({ page }) => {
  await page.goto('/ja/dashboard');
  await expect(page).toHaveScreenshot('dashboard.png', {
    fullPage: true,
    threshold: 0.2,
  });
});
```

### 初回スクリーンショット作成コマンド

```bash
pnpm test:e2e --update-snapshots
```

---

## 7. GitHub Actions CI Pipeline

### `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: 9

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Lint
        run: pnpm lint

      - name: Type check
        run: pnpm typecheck

      - name: Build
        run: pnpm build

      - name: E2E test
        run: pnpm test:e2e
```

---

## 8. PR 自動チェック

上記 `ci.yml` に含める。E2E 実行時間を短縮するため、並列ジョブ化例：

```yaml
jobs:
  lint-and-typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck

  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build

  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm test:e2e
```

### `package.json` typecheck スクリプト

```json
"typecheck": "tsc --noEmit"
```

---

## 9. Dependabot

### `.github/dependabot.yml`

```yaml
version: 2
updates:
  - package-ecosystem: 'npm'
    directory: '/'
    schedule:
      interval: 'weekly'
    open-pull-requests-limit: 10
```

---

## 10. @next/bundle-analyzer

### インストール

```bash
pnpm add -D @next/bundle-analyzer
```

### `next.config.ts` 修正

```ts
import withBundleAnalyzer from '@next/bundle-analyzer';

const withAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

export default withAnalyzer(withNextIntl(nextConfig));
```

### `package.json` スクリプト

```json
"analyze": "ANALYZE=true pnpm build"
```

---

## 11. Core Web Vitals

### `components/providers/web-vitals-provider.tsx`

```tsx
'use client';

import { useReportWebVitals } from 'next/web-vitals';

export function WebVitalsProvider() {
  useReportWebVitals((metric) => {
    if (process.env.NODE_ENV === 'production') {
      // 例: sendToAnalytics(metric);
    }
    // eslint-disable-next-line no-console
    console.log('[WebVitals]', metric);
  });

  return null;
}
```

### `app/[locale]/layout.tsx` への組み込み

```tsx
import { WebVitalsProvider } from '@/components/providers/web-vitals-provider';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <WebVitalsProvider />
        {children}
      </body>
    </html>
  );
}
```

---

## 12. Sentry

### インストール

```bash
pnpm add @sentry/nextjs
```

### `sentry.client.config.ts`

```ts
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
  debug: process.env.NODE_ENV === 'development',
});
```

### `sentry.server.config.ts`

```ts
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0,
});
```

### `sentry.edge.config.ts`

```ts
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0,
});
```

### `.env.local` 例

```env
NEXT_PUBLIC_SENTRY_DSN=https://xxx@yyy.ingest.sentry.io/zzz
SENTRY_DSN=https://xxx@yyy.ingest.sentry.io/zzz
```

---

## 13. CONTRIBUTING.md

### 概要構成

````markdown
# CONTRIBUTING.md

## 開発環境のセットアップ

```bash
pnpm install
cp .env.example .env.local
```
````

## ブランチ戦略

- `main`: 本番反映用
- `develop`: 統合ブランチ
- `feature/*`: 機能開発

## コミット規約

Conventional Commits に従う。

```
feat: 新機能
fix: バグ修正
refactor: リファクタリング
docs: ドキュメント
chore: 雑務
```

## PR 手順

1. `develop` から `feature/<name>` を作成
2. 変更をコミット
3. `pnpm lint` / `pnpm build` / `pnpm test:e2e` をパスさせる
4. `develop` へ PR を作成

## レビュー指針

- Server/Client 境界を意識する
- E2E テストに影響する変更はテストを追加・更新する

````

---

## 14. Storybook

### インストール

```bash
pnpm dlx storybook@latest init
````

### `components/ui/button.stories.tsx` 例

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './button';

const meta: Meta<typeof Button> = {
  component: Button,
  title: 'UI/Button',
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    children: 'Button',
    variant: 'default',
  },
};

export const Secondary: Story = {
  args: {
    children: 'Secondary',
    variant: 'secondary',
  },
};
```

### `package.json` スクリプト

```json
"storybook": "storybook dev -p 6006",
"build-storybook": "storybook build"
```

---

## 15. OpenAPI 自動型生成

### インストール

```bash
pnpm add -D openapi-typescript
```

### `package.json` スクリプト

```json
"generate:api-types": "openapi-typescript http://localhost:8080/api/v1/api-docs -o types/api-generated.d.ts"
```

### フォールバック用スクリプト `scripts/generate-api-types.ts`

```ts
import fs from 'fs/promises';
import { execSync } from 'child_process';

const specUrl = process.env.OPENAPI_SPEC_URL || 'http://localhost:8080/api/v1/api-docs';
const outputPath = 'types/api-generated.d.ts';

async function main() {
  try {
    execSync(`npx openapi-typescript ${specUrl} -o ${outputPath}`, { stdio: 'inherit' });
  } catch (error) {
    console.warn('Failed to fetch live OpenAPI spec, using fallback.');
    await fs.access(outputPath);
  }
}

main();
```

### `.env.local` 例

```env
OPENAPI_SPEC_URL=http://localhost:8080/api/v1/api-docs
```
