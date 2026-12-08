import { HTTPError } from "ky";

export type ErrorPayload = Record<string, unknown> | null;

export class ApiError extends Error {
  code?: string;
  errors?: Record<string, unknown>;
  response?: Response;
  status: number;

  constructor(
    status: number,
    message: string,
    response?: Response,
    details?: { code?: string; errors?: Record<string, unknown> },
  ) {
    super(message);
    this.name = "ApiError";
    this.code = details?.code;
    this.errors = details?.errors;
    this.response = response;
    this.status = status;
  }
}

export function readErrorMessage(payload: ErrorPayload) {
  if (!payload) return null;

  for (const key of ["message", "error", "detail"]) {
    const value = payload[key];

    if (Array.isArray(value)) {
      const messages = value
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim());

      if (messages.length > 0) return messages.join("، ");
    }

    if (typeof value === "string" && value.trim()) return value;
  }

  return null;
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export function isUnauthorizedApiError(error: unknown) {
  if (error instanceof ApiError) return error.status === 401;
  if (error instanceof HTTPError) return error.response.status === 401;

  return false;
}

export function isForbiddenApiError(error: unknown) {
  if (error instanceof ApiError) return error.status === 403;
  if (error instanceof HTTPError) return error.response.status === 403;
  if (Boolean(error) && typeof error === "object") {
    const err = error as { status?: number; response?: { status?: number } };
    return err.status === 403 || err.response?.status === 403;
  }

  return false;
}

export function getApiErrorCode(error: unknown) {
  return error instanceof ApiError ? error.code : undefined;
}

export function getApiFieldError(error: unknown, field: string) {
  if (!(error instanceof ApiError) || !error.errors) return null;

  const value = error.errors[field];
  if (typeof value === "string" && value.trim()) return value.trim();

  if (Array.isArray(value)) {
    const message = value.find(
      (item): item is string => typeof item === "string" && item.trim().length > 0,
    );
    return message?.trim() ?? null;
  }

  return null;
}
