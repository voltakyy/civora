import { handleStaticDemoApi } from "./staticDemoApi";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const IS_STATIC_DEMO = process.env.NEXT_PUBLIC_STATIC_DEMO === "1";

export function withBasePath(path: string): string {
  if (!path) return path;
  if (/^https?:\/\//i.test(path) || path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }
  if (!BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

export class ApiError extends Error {
  code: string;
  status: number;
  constructor(message: string, code = "API_ERROR", status = 500) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export function getApiBase(): string {
  if (typeof window === "undefined") {
    return process.env.API_INTERNAL_URL || "http://127.0.0.1:8080";
  }
  return "";
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<{ data: T; meta?: { page: number; limit: number; total: number } }> {
  if (IS_STATIC_DEMO && typeof window !== "undefined") {
    return handleStaticDemoApi<T>(path, options);
  }
  if (IS_STATIC_DEMO && typeof window === "undefined") {
    return { data: [] as unknown as T };
  }

  const { token, headers, ...rest } = options;
  const base = getApiBase();
  const url = `${base}${path}`;

  const reqHeaders = new Headers(headers);
  if (!(rest.body instanceof FormData) && !reqHeaders.has("Content-Type")) {
    reqHeaders.set("Content-Type", "application/json");
  }
  if (token) {
    reqHeaders.set("Authorization", `Bearer ${token}`);
  } else if (typeof window !== "undefined") {
    const stored = window.localStorage.getItem("civora_access_token");
    if (stored && !reqHeaders.has("Authorization")) {
      reqHeaders.set("Authorization", `Bearer ${stored}`);
    }
  }

  const res = await fetch(url, {
    ...rest,
    headers: reqHeaders,
    credentials: "include",
    cache: "no-store",
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json?.error?.message || `Request failed (${res.status})`;
    const code = json?.error?.code || "REQUEST_FAILED";
    throw new ApiError(msg, code, res.status);
  }
  return json;
}

export async function uploadImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await apiFetch<{ url: string }>("/api/v1/uploads", {
    method: "POST",
    body: fd,
  });
  return res.data.url;
}
