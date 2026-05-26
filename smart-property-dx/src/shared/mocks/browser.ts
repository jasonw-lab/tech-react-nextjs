export async function startMockWorker() {
  const enableMsw = import.meta.env.VITE_ENABLE_MSW === "true";
  const mockAuthOnly = import.meta.env.VITE_MOCK_AUTH_ONLY === "true";

  // MSW有効 または 認証のみモック の場合に起動
  if (!import.meta.env.DEV || (!enableMsw && !mockAuthOnly)) {
    return;
  }

  const { worker } = await import("@/shared/mocks/worker");
  await worker.start({ onUnhandledRequest: "bypass" });
}
