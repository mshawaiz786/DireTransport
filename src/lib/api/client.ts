import "server-only";

/**
 * Single boundary between the frontend and the backend API.
 *
 * The backend (built later by a separate team) must serve the website and the
 * mobile apps from the same versioned API (PROJECT_BRIEF §4, §6.4). Every
 * feature should call it through a typed function in src/lib/api/<domain>.ts
 * that uses `apiFetch`, never `fetch` directly from components. Until the API
 * exists, those functions can return mock data with the same types.
 *
 * Client components that need live data (e.g. the instant quote) should call a
 * Server Action or route handler that uses this client, so the API base URL
 * and any credentials never reach the browser, and the CSP can stay "self".
 */

const API_BASE_URL = process.env.API_BASE_URL;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiFetchOptions = Omit<RequestInit, "body"> & {
  /** JSON-serializable request body. */
  json?: unknown;
  /** Locale for translated API responses (sent as Accept-Language). */
  locale?: string;
};

export async function apiFetch<T>(path: string, { json, locale, headers, ...init }: ApiFetchOptions = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("API_BASE_URL is not set. See .env.example.");
  }

  const response = await fetch(new URL(path, API_BASE_URL), {
    ...init,
    headers: {
      Accept: "application/json",
      ...(json !== undefined && { "Content-Type": "application/json" }),
      ...(locale && { "Accept-Language": locale }),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : undefined,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => undefined);
    throw new ApiError(`API request failed: ${response.status} ${path}`, response.status, body);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
