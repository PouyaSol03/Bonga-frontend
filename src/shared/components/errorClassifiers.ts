import { ApiError, isForbiddenApiError } from "../api/api";

function readErrorStatus(error: unknown): number | undefined {
  if (error instanceof ApiError) return error.status;
  if (Boolean(error) && typeof error === "object") {
    const err = error as { status?: unknown; response?: { status?: unknown } };
    if (typeof err.status === "number") return err.status;
    if (typeof err.response?.status === "number") return err.response.status;
  }
  return undefined;
}

function isCorsError(error: unknown) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return false;
  }
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  if (msg.includes("cors")) return true;
  return (
    error.name === "TypeError" &&
    (msg.includes("failed to fetch") || msg.includes("load failed") || msg.includes("networkerror"))
  );
}

/**
 * Only actual server/gateway/CORS errors (500, 502, 504, CORS) show the server error state.
 */
export function isServerError(error: unknown) {
  const status = readErrorStatus(error);
  if (status === 500 || status === 502 || status === 504) {
    return true;
  }
  return isCorsError(error);
}

export function isNotFoundError(error: unknown) {
  return readErrorStatus(error) === 404;
}

/**
 * Any network failure, request timeout, unreachable service (0, 408, 503),
 * or offline device counts as "no connection".
 */
export function isNoConnectionError(error: unknown) {
  if (isForbiddenApiError(error) || isServerError(error)) {
    return false;
  }

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return true;
  }

  const status = readErrorStatus(error);
  if (status !== undefined) {
    return status === 0 || status === 408 || status === 503;
  }

  if (error instanceof Error) {
    const name = error.name;
    const msg = error.message.toLowerCase();
    if (
      name === "TimeoutError" ||
      name === "AbortError" ||
      name === "TypeError" ||
      msg.includes("timeout") ||
      msg.includes("timed out") ||
      msg.includes("failed to fetch") ||
      msg.includes("network") ||
      msg.includes("load failed") ||
      msg.includes("err_internet_disconnected") ||
      msg.includes("err_network") ||
      msg.includes("err_connection")
    ) {
      return true;
    }
  }

  return error != null;
}
