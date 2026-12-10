import ky, { HTTPError, type Options } from "ky";

import {
  clearStoredAuthSession,
  getStoredAccessToken,
} from "../auth/auth-storage";
import { ApiError, type ErrorPayload, readErrorMessage } from "./apiErrors";
import {
  baseUrl,
  baseUrlV2,
  isAuthApiRequest,
  isPublicApiRequest,
  normalizeSearchParams,
  type ApiQueryParams,
} from "./apiUrlHelpers";
import { getApiUserType, resolveV2Url, rewriteBusinessUrlToPersonal } from "./apiV2Helpers";

export {
  ApiError,
  getApiErrorCode,
  getApiErrorMessage,
  getApiFieldError,
  isForbiddenApiError,
  isUnauthorizedApiError,
} from "./apiErrors";
export { baseUrl, getApiAssetUrl, websocketBaseUrl, type ApiQueryParams } from "./apiUrlHelpers";
export { getActiveV2Role, getV2RoleSegment, type V2RoleSegment } from "./apiV2Helpers";

function isBackgroundPollingRequest(request: Request) {
  try {
    const pathname = new URL(request.url).pathname;
    return /(?:^|\/)(?:chat\/unread-count|notifications\/unread-count)(?:\/|$)/i.test(pathname);
  } catch {
    return false;
  }
}

function redirectForAuthError(status: number) {
  if (typeof window === "undefined" || status !== 401) return;

  const hasSession = Boolean(getStoredAccessToken());
  clearStoredAuthSession();
  if (hasSession && !window.location.pathname.startsWith("/login")) {
    const returnTo = `${window.location.pathname}${window.location.search}`;
    window.sessionStorage.setItem("bonga-login-redirect-path", returnTo);
    window.location.assign("/login/phone");
  }
}

const apiOptions: Options = {
  cache: "no-store",
  credentials: "include",
  headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest" },
  hooks: {
    init: [
      (options) => {
        if (
          options.searchParams &&
          typeof options.searchParams === "object" &&
          !Array.isArray(options.searchParams) &&
          !(options.searchParams instanceof URLSearchParams)
        ) {
          options.searchParams = normalizeSearchParams(options.searchParams as ApiQueryParams);
        }
      },
    ],
    afterResponse: [
      ({ request, options, response }) => {
        if (options.context?.allowNonJsonResponse === true) return;
        if (request.method === "HEAD" || response.status === 204 || response.status === 205) return;

        const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
        const isJsonResponse =
          contentType.includes("application/json") ||
          contentType.includes("application/problem+json") ||
          /\bapplication\/[a-z0-9.+-]+\+json\b/.test(contentType);

        if (!isJsonResponse) {
          if (
            response.status === 401 &&
            !isAuthApiRequest(request) &&
            !isPublicApiRequest(request, options) &&
            !isBackgroundPollingRequest(request)
          ) {
            redirectForAuthError(response.status);
          }

          const message = contentType.includes("text/html")
            ? "پاسخ HTML غیرمنتظره از سرور دریافت شد. مسیر API یا نشست کاربر را بررسی کنید."
            : "پاسخ API باید با فرمت JSON ارسال شود.";
          throw new ApiError(response.status || 500, message, response);
        }
      },
    ],
    beforeError: [
      async ({ error, request }) => {
        if (error instanceof HTTPError) {
          const isAuth = request ? isAuthApiRequest(request) : false;
          const isPublic = request ? isPublicApiRequest(request) : false;
          const isBackground = request ? isBackgroundPollingRequest(request) : false;
          if (error.response.status === 401 && !isAuth && !isPublic && !isBackground) {
            redirectForAuthError(error.response.status);
          }
          const payload =
            error.data && typeof error.data === "object" ? (error.data as ErrorPayload) : null;
          const code = typeof payload?.code === "string" ? payload.code : undefined;
          const errors =
            payload?.errors && typeof payload.errors === "object" && !Array.isArray(payload.errors)
              ? (payload.errors as Record<string, unknown>)
              : undefined;

          return new ApiError(
            error.response.status,
            readErrorMessage(payload) ?? "درخواست با خطا مواجه شد.",
            error.response,
            { code, errors },
          );
        }
        return error;
      },
    ],
    beforeRequest: [
      ({ request, options }) => {
        if (isPublicApiRequest(request, options) || isAuthApiRequest(request)) {
          request.headers.delete("user-type");
        } else {
          request.headers.set("user-type", getApiUserType(request));
        }
        if (options.context.authenticated === false) return;
        const accessToken = getStoredAccessToken();
        if (accessToken) request.headers.set("Authorization", `Bearer ${accessToken}`);
      },
    ],
    beforeRetry: [
      ({ request, options }) => {
        if (options.context.authenticated === false) return;
        const token = getStoredAccessToken();
        if (token) request.headers.set("Authorization", `Bearer ${token}`);
        else request.headers.delete("Authorization");
      },
    ],
  },
  parseJson: (text) => (text ? JSON.parse(text) : null),
  prefix: baseUrl || "/",
  retry: {
    limit: 1,
    methods: ["get", "post", "put", "patch", "delete", "head", "options", "trace"],
    statusCodes: [401],
    delay: () => 250,
    shouldRetry: ({ error, retryCount }) => {
      if (retryCount > 1) return false;
      if (!(error instanceof HTTPError) || error.response.status !== 401) return false;
      if (isAuthApiRequest(error.request)) return false;
      return Boolean(getStoredAccessToken());
    },
  },
};

const apiOptionsV2: Options = {
  ...apiOptions,
  prefix: baseUrlV2 || "/api/v2",
  hooks: {
    ...apiOptions.hooks,
    afterResponse: [
      async (input) => {
        const { request, options, response } = input;
        if (response.status === 403) {
          const personalUrl = rewriteBusinessUrlToPersonal(request.url);
          if (personalUrl) {
            const hasBody = !["GET", "HEAD"].includes(request.method);
            const body = hasBody ? (!request.bodyUsed ? await request.clone().arrayBuffer() : options.body) : undefined;
            return fetch(
              new Request(personalUrl, {
                body,
                cache: request.cache,
                credentials: request.credentials,
                headers: request.headers,
                integrity: request.integrity,
                keepalive: request.keepalive,
                method: request.method,
                mode: request.mode,
                referrer: request.referrer,
                referrerPolicy: request.referrerPolicy,
                signal: request.signal,
              }),
            );
          }
        }
        for (const hook of apiOptions.hooks?.afterResponse ?? []) {
          const result = await hook(input);
          if (result) return result;
        }
      },
    ],
    beforeRequest: [
      async ({ request, options }) => {
        request.headers.delete("user-type");
        if (options.context?.authenticated !== false) {
          const accessToken = getStoredAccessToken();
          if (accessToken) request.headers.set("Authorization", `Bearer ${accessToken}`);
        }
        const resolvedUrl = resolveV2Url(request.url);
        if (resolvedUrl !== request.url) {
          const hasBody = !["GET", "HEAD"].includes(request.method);
          const bodyBuffer = hasBody ? await request.clone().arrayBuffer() : undefined;
          return new Request(resolvedUrl, {
            body: bodyBuffer && bodyBuffer.byteLength > 0 ? bodyBuffer : undefined,
            cache: request.cache,
            credentials: request.credentials,
            headers: request.headers,
            integrity: request.integrity,
            keepalive: request.keepalive,
            method: request.method,
            mode: request.mode,
            referrer: request.referrer,
            referrerPolicy: request.referrerPolicy,
            signal: request.signal,
          });
        }
      },
    ],
  },
};

export const api = ky.create(apiOptions);
export const apiV2 = ky.create(apiOptionsV2);
export const publicApi = api.extend({ context: { authenticated: false } });
export const publicApiV2 = apiV2.extend({ context: { authenticated: false } });
export const client = { v1: api, v2: apiV2 };
