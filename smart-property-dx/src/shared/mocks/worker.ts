import { setupWorker } from "msw/browser";
import { handlers } from "@/shared/mocks/handlers";
import { authOnlyHandlers } from "@/shared/mocks/handlers-auth-only";

// VITE_MOCK_AUTH_ONLY=true の場合、認証のみモック（他は実API）
const selectedHandlers =
  import.meta.env.VITE_MOCK_AUTH_ONLY === "true" ? authOnlyHandlers : handlers;

export const worker = setupWorker(...selectedHandlers);
