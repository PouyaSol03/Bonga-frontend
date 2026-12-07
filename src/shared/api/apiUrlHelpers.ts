import type { Options } from "ky";

export type ApiQueryParams = Record<string, string | number | boolean | null | undefined>;

function trimTrailingSlashes(value: string) {
  return value.trim().replace(/\/+$/, "");
}

export function normalizeApiBaseUrl(value: string) {
  const trimmed = trimTrailingSlashes(value);
  if (import.meta.env?.MODE === "test") {
    return trimmed;
  }
  if (import.meta.env?.DEV && trimmed) {
    try {
      if (/^https?:\/\//i.test(trimmed)) {
        const url = new URL(trimmed);
        if (!url.hostname.includes("bonga.exirfirm.com")) {
          return trimTrailingSlashes(url.pathname);
        }
      }
    } catch {
      // ignore
    }
  }
  return trimmed;
}

export function normalizeWebSocketBaseUrl(value: string) {
  return trimTrailingSlashes(value).replace(/\/(?:api(?:\/v\d+)?)?$/i, "");
}

export const configuredApiBaseUrl = import.meta.env?.VITE_API_BASE_URL ?? "";
export const configuredApiBaseUrlV2 =
  import.meta.env?.VITE_API_BASE_URL_V2 ??
  (configuredApiBaseUrl
    ? /\/v1\/?$/i.test(configuredApiBaseUrl)
      ? configuredApiBaseUrl.replace(/\/v1\/?$/i, "/v2")
      : `${configuredApiBaseUrl.replace(/\/+$/, "")}/v2`
    : "/api/v2");

export const baseUrl = normalizeApiBaseUrl(configuredApiBaseUrl);
export const baseUrlV2 = normalizeApiBaseUrl(configuredApiBaseUrlV2);

export const websocketBaseUrl = normalizeWebSocketBaseUrl(
  import.meta.env?.VITE_WEBSOCKET_BASE_URL ?? configuredApiBaseUrl,
);

export function getRequestPathname(request: Request) {
  try {
    return new URL(request.url).pathname;
  } catch {
    return "";
  }
}

export function isPublicApiRequest(request: Request, options?: Options) {
  if (options?.context?.authenticated === false) return true;

  return /(?:^|\/)public(?:\/|$)/i.test(getRequestPathname(request));
}

export function isAuthApiRequest(request: Request) {
  const pathname = getRequestPathname(request);

  return (
    /(?:^|\/)auth(?:\/|$)/i.test(pathname) ||
    /(?:^|\/)(?:login|logout|otp|request-otp|verify-otp|resend-otp)(?:\/|$)/i.test(pathname)
  );
}

export function normalizeSearchParams(params?: ApiQueryParams) {
  if (!params) return undefined;

  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ""),
  ) as Record<string, string | number | boolean>;
}

export function getApiAssetUrl(path: string) {
  const normalizedPath = path.trim();

  if (!normalizedPath || normalizedPath.toLowerCase().includes("data:image/")) {
    return "";
  }

  if (
    normalizedPath.startsWith("http://") ||
    normalizedPath.startsWith("https://") ||
    normalizedPath.startsWith("blob:")
  ) {
    return normalizedPath;
  }

  let fullPath = normalizedPath;
  if (
    !fullPath.startsWith("/") &&
    !fullPath.startsWith("public/") &&
    !fullPath.startsWith("uploads/") &&
    !fullPath.startsWith("assets/")
  ) {
    fullPath = `/public/uploads/image/advertiseImg/${fullPath}`;
  } else if (!fullPath.startsWith("/")) {
    fullPath = `/${fullPath}`;
  }

  const rawApiUrl =
    import.meta.env?.VITE_API_URL ||
    import.meta.env?.VITE_API_BASE_URL ||
    import.meta.env?.VITE_API_BASE_URL_V2 ||
    configuredApiBaseUrl ||
    "";

  let backendOrigin = "";
  if (rawApiUrl && /^https?:\/\//i.test(rawApiUrl)) {
    try {
      backendOrigin = new URL(rawApiUrl).origin;
    } catch {
      backendOrigin = String(rawApiUrl).replace(/\/api.*$/, "").replace(/\/+$/, "");
    }
  }

  return backendOrigin ? `${backendOrigin}${fullPath}` : fullPath;
}
