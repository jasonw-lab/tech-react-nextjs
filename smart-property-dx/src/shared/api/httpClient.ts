import { ApiError, type ApiErrorPayload } from "@/shared/api/apiError";

export const AUTH_API_PREFIX = "/api/v1";
export const REALTY_API_PREFIX = "/api/v1";

export type Result<T> = {
  code?: string;
  msg?: string;
  data: T;
};

export type PageResult<T> = {
  list?: T[];
  records?: T[];
  total: number;
  pageNum?: number;
  pageSize?: number;
};

type HttpClientOptions = RequestInit & {
  token?: string | null;
};

type ApiScope = "auth" | "realty";

function resolveApiPath(path: string, scope: ApiScope) {
  if (path.startsWith("http") || path.startsWith("/api/")) {
    return path;
  }

  const prefix = scope === "realty" ? REALTY_API_PREFIX : AUTH_API_PREFIX;
  return `${prefix}${path.startsWith("/") ? path : `/${path}`}`;
}

function authHeaders(token?: string | null) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseJson(response: Response) {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    // JSON解析に失敗した場合（500エラーのHTMLなどが返ってきた場合）は生のテキストを返す
    return { message: text };
  }
}

function unwrapResult<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    const result = payload as Result<T>;
    if (result.code && result.code !== "00000") {
      throw new ApiError(200, {
        errorCode: result.code,
        message: result.msg,
      });
    }
    return result.data;
  }

  return payload as T;
}

export async function httpClient<T>(path: string, options: HttpClientOptions = {}, scope: ApiScope = "realty") {
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  Object.entries(authHeaders(options.token)).forEach(([key, value]) => headers.set(key, value));

  const response = await fetch(resolveApiPath(path, scope), {
    ...options,
    headers,
  });

  const payload = await parseJson(response);

  if (!response.ok) {
    throw new ApiError(response.status, payload as ApiErrorPayload | undefined);
  }

  return unwrapResult<T>(payload);
}
