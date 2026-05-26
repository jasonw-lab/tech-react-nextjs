import { httpClient } from "@/shared/api/httpClient";
import type { CaptchaInfo, CurrentUser, LoginRequest, LoginResponse } from "@/features/auth/authTypes";

export async function getCaptcha() {
  return httpClient<CaptchaInfo>("/auth/captcha", { method: "GET" }, "auth");
}

export async function login(request: LoginRequest) {
  return httpClient<LoginResponse>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify(request),
    },
    "auth",
  );
}

export async function fetchCurrentUser(token: string) {
  return httpClient<CurrentUser>(
    "/users/me",
    {
      method: "GET",
      token,
    },
    "auth",
  );
}

export async function logout() {
  return httpClient<void>(
    "/auth/logout",
    {
      method: "DELETE",
      token: localStorage.getItem("smart-property-search.token"),
    },
    "auth",
  ).catch(() => undefined);
}
