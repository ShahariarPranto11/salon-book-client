import { authClient } from "@/lib/auth-client";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "";

export const isBackendConfigured = Boolean(API_BASE_URL);

interface CachedToken {
  token: string;
  expiresAtMs: number;
}

let cachedToken: CachedToken | null = null;

function decodeJwtExpMs(token: string): number {
  try {
    const [, payloadSegment] = token.split(".");
    if (!payloadSegment) return Date.now() + 5 * 60 * 1000;
    const base64 = payloadSegment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp === "number") {
      return payload.exp * 1000;
    }
  } catch {
    // Fallback to short cache window if payload cannot be decoded
  }
  return Date.now() + 5 * 60 * 1000;
}

/**
 * Clears any cached short-lived Better Auth JWT (call on sign-out or 401).
 */
export function clearAuthTokenCache() {
  cachedToken = null;
}

/**
 * Retrieves a short-lived signed JWT from Better Auth (`/api/auth/token`)
 * using the active HTTP-only session cookie.
 */
export async function getAuthToken(forceRefresh = false): Promise<string> {
  const safetyBufferMs = 60_000;
  if (
    !forceRefresh &&
    cachedToken &&
    cachedToken.expiresAtMs - safetyBufferMs > Date.now()
  ) {
    return cachedToken.token;
  }

  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    cachedToken = null;
    throw new Error(
      error?.message || "Your session has expired. Please sign in again."
    );
  }

  cachedToken = {
    token: data.token,
    expiresAtMs: decodeJwtExpMs(data.token),
  };

  return data.token;
}

export async function parseApiError(
  response: Response,
  fallback: string
): Promise<string> {
  try {
    const body = (await response.json()) as {
      message?: string;
      error?: string;
    };
    return body.message || body.error || fallback;
  } catch {
    return fallback;
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, "headers"> {
  headers?: Record<string, string>;
  /** Set to true to attach a Better Auth Bearer JWT (default: false). */
  auth?: boolean;
}

/**
 * Wrapper around fetch targeting NEXT_PUBLIC_API_BASE_URL.
 * When `auth: true`, automatically attaches `Authorization: Bearer <jwt>`
 * and retries once with a fresh token if the server responds with 401.
 */
export async function apiFetch(
  path: string,
  options: ApiFetchOptions = {}
): Promise<Response> {
  if (!API_BASE_URL) {
    throw new Error(
      "Backend server is not connected yet. Set NEXT_PUBLIC_API_BASE_URL."
    );
  }

  const { auth = false, headers = {}, ...rest } = options;
  const normalizedBase = API_BASE_URL.replace(/\/api$/i, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const apiPath = normalizedPath.startsWith("/api/")
    ? normalizedPath
    : `/api${normalizedPath}`;
  const url = `${normalizedBase}${apiPath}`;

  const execute = async (forceRefreshToken: boolean) => {
    const requestHeaders: Record<string, string> = {
      Accept: "application/json",
      ...headers,
    };

    if (auth) {
      const token = await getAuthToken(forceRefreshToken);
      requestHeaders.Authorization = `Bearer ${token}`;
    }

    return fetch(url, {
      ...rest,
      credentials: "include",
      headers: requestHeaders,
    });
  };

  const response = await execute(false);

  if (auth && response.status === 401) {
    clearAuthTokenCache();
    return execute(true);
  }

  return response;
}
