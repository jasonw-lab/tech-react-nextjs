export type ApiErrorPayload = {
  errorCode?: string;
  message?: string;
  traceId?: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly errorCode?: string;
  readonly traceId?: string;

  constructor(status: number, payload?: ApiErrorPayload) {
    super(payload?.message || `API request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = payload?.errorCode;
    this.traceId = payload?.traceId;
  }
}
