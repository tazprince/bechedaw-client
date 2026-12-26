import { authClient } from "./auth-client";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

async function getBearerToken() {
  try {
    if (typeof authClient.token === "function") {
      const res = await authClient.token();
      if (res?.data?.token) return res.data.token;
    }
    const session = await authClient.getSession();
    return session?.data?.session?.token || null;
  } catch {
    return null;
  }
}

export async function apiRequest(path, options = {}) {
  const { auth = true, headers = {}, body, ...rest } = options;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  // API_BASE-এ ইতিমধ্যে /api থাকলে ডাবল /api/api এড়ানো
  const finalPath =
    API_BASE.endsWith("/api") && normalizedPath.startsWith("/api/")
      ? normalizedPath.slice(4)
      : normalizedPath;

  const finalHeaders = {
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...headers,
  };

  if (auth) {
    const token = await getBearerToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE}${finalPath}`, {
    ...rest,
    headers: finalHeaders,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}