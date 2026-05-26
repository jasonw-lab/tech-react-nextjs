# Smart Property Search Frontend

PH0-UI-BASE implements the UI foundation described in `docs/adr/ADR-009-ui-architecture.md`.

## Stack

- React + TypeScript + Vite
- Tailwind CSS + shadcn/ui compatible component placement
- React Router
- TanStack Query
- Zustand for lightweight auth state
- Playwright for E2E smoke tests

## Commands

```bash
cd apps/frontend
npm install
npm run dev
npm run build
npm run lint
npm run test:e2e
```

The dev server port is controlled by `.env` (`VITE_PORT`, default `5173`).
API calls are proxied to `VITE_BACKEND_URL` or `http://localhost:8000`.

## API Prefixes

- Existing auth API: `/api/v1/auth`, `/api/v1/users/me`
- Property-domain API: `/api/v1/properties`, `/api/v1/property-import-jobs`

JWT auth is used for MVP compatibility with the existing backend. Cookie + CSRF auth remains a later-phase design target from ADR-009.

## data-testid Rule

Use kebab-case with the screen or feature prefix:

- `login-page`
- `login-submit-button`
- `app-shell`
- `nav-property-search`
- `property-search-page`

## Structure

```text
src/
  app/          routing, providers, layouts
  pages/        route-level screen placeholders
  features/     use-case logic such as auth and property search
  entities/     property entity types, API, query keys
  shared/       API client, generic components, utilities
  components/ui shadcn/ui primitives
```
