import { authClient } from "./auth-client";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

let cachedToken = null;
let cachedAt = 0;
let inflightTokenPromise = null;
const TOKEN_TTL_MS = 15_000;

let cachedMe = null;
let cachedMeAt = 0;
let inflightMePromise = null;
const ME_TTL_MS = 5_000;

const inflightGetRequests = new Map();

function extractToken(payload) {
  if (!payload || typeof payload !== "object") return null;
  return (
    payload?.data?.token ||
    payload?.data?.jwt ||
    payload?.token ||
    payload?.jwt ||
    null
  );
}

async function getBearerToken({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && cachedToken && now - cachedAt < TOKEN_TTL_MS) {
    return cachedToken;
  }

  if (!forceRefresh && inflightTokenPromise) {
    return inflightTokenPromise;
  }

  inflightTokenPromise = (async () => {
    try {
      if (typeof authClient?.token === "function") {
        const res = await authClient.token();
        const token = extractToken(res);
        if (token) {
          cachedToken = token;
          cachedAt = Date.now();
          return token;
        }
      }

      if (typeof authClient?.getSession === "function") {
        const session = await authClient.getSession();
        const sessionToken =
          session?.data?.session?.token || session?.session?.token || null;
        if (sessionToken) {
          cachedToken = sessionToken;
          cachedAt = Date.now();
          return sessionToken;
        }
      }

      cachedToken = null;
      cachedAt = 0;
      return null;
    } catch {
      cachedToken = null;
      cachedAt = 0;
      return null;
    } finally {
      inflightTokenPromise = null;
    }
  })();

  return inflightTokenPromise;
}

export function clearApiTokenCache() {
  cachedToken = null;
  cachedAt = 0;
  inflightTokenPromise = null;
  cachedMe = null;
  cachedMeAt = 0;
  inflightMePromise = null;
  inflightGetRequests.clear();
}

export async function waitForAuthReady(fallbackUser = null) {
  clearApiTokenCache();
  let authUser = fallbackUser || null;

  for (let i = 0; i < 6; i++) {
    const sessionRes = await authClient.getSession().catch(() => null);
    const candidate = sessionRes?.data?.user || sessionRes?.user;
    if (candidate?.id || candidate?.email) {
      authUser = { ...authUser, ...candidate };
      const token = await getBearerToken({ forceRefresh: true });
      if (token || i >= 1) break;
    }
    await new Promise((r) => setTimeout(r, 150));
  }

  return authUser;
}

export async function apiRequest(path, options = {}) {
  const { auth = true, headers = {}, body, _retried = false, ...rest } = options;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const finalPath =
    API_BASE.endsWith("/api") && normalizedPath.startsWith("/api/")
      ? normalizedPath.slice(4)
      : normalizedPath;

  const method = (rest.method || "GET").toUpperCase();
  const isGET = method === "GET" && body === undefined;

  if (auth && finalPath === "/users/me" && isGET && !_retried) {
    const now = Date.now();
    if (cachedMe && now - cachedMeAt < ME_TTL_MS) {
      return cachedMe;
    }
    if (inflightMePromise) {
      return inflightMePromise;
    }
  }

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const finalHeaders = {
    ...(body !== undefined && !isFormData
      ? { "Content-Type": "application/json" }
      : {}),
    ...headers,
  };

  if (auth) {
    const token = await getBearerToken({ forceRefresh: _retried });
    if (token && !finalHeaders.Authorization) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const requestUrl = `${API_BASE}${finalPath}`;

  const execFetch = async () => {
    const res = await fetch(requestUrl, {
      ...rest,
      method,
      headers: finalHeaders,
      credentials: "include",
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });

    const data = await res.json().catch(() => ({}));

    if (res.status === 401 && auth && !_retried) {
      clearApiTokenCache();
      await new Promise((r) => setTimeout(r, 150));
      return apiRequest(path, { ...options, _retried: true });
    }

    if (!res.ok) {
      const error = new Error(data?.message || `Request failed (${res.status})`);
      error.status = res.status;
      error.url = requestUrl;
      error.data = data;
      throw error;
    }

    if (auth && finalPath === "/users/me" && isGET) {
      cachedMe = data;
      cachedMeAt = Date.now();
    }

    return data;
  };

  if (auth && finalPath === "/users/me" && isGET && !_retried) {
    inflightMePromise = execFetch().finally(() => {
      inflightMePromise = null;
    });
    return inflightMePromise;
  }

  if (isGET && !_retried) {
    const dedupeKey = `${auth ? "1" : "0"}:${requestUrl}`;
    if (inflightGetRequests.has(dedupeKey)) {
      return inflightGetRequests.get(dedupeKey);
    }
    const promise = execFetch().finally(() => {
      inflightGetRequests.delete(dedupeKey);
    });
    inflightGetRequests.set(dedupeKey, promise);
    return promise;
  }

  return execFetch();
}