import { ApiError } from "./ApiError";

export const API_URL = import.meta.env.VITE_API_URL;

export const TOKEN_KEY = "token";

type RequestOptions = RequestInit & { auth?: boolean };

export async function request<T>(
  path: string,
  { auth = false, ...init }: RequestOptions = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  const token = localStorage.getItem(TOKEN_KEY);

  if (auth && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (
    init.body &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  const body =
    response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof body?.message === "string"
        ? body.message
        : `Response status: ${response.status}`;
    throw new ApiError(response.status, message);
  }

  return body as T;
}
