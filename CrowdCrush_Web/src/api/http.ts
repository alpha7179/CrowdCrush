const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
const REQUEST_TIMEOUT_MS = 10_000;

export const USE_DEMO_DATA = API_URL === '';

export class ApiError extends Error {
  readonly status: number;
  readonly error: string;
  readonly retryAfterSec?: number;
  readonly requestId?: string;

  constructor(status: number, body: { error?: string; retryAfterSec?: number; requestId?: string }) {
    super(body.error ?? `http_${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.error = body.error ?? `http_${status}`;
    this.retryAfterSec = body.retryAfterSec;
    this.requestId = body.requestId;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'DELETE';
  body?: unknown;
  token?: string | null;
  retries?: number;
}

let tokenProvider: () => string | null = () => null;
export function setTokenProvider(fn: () => string | null) {
  tokenProvider = fn;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (USE_DEMO_DATA) {
    throw new Error('apiRequest called without VITE_API_URL');
  }
  const { method = 'GET', body, retries = 1 } = options;
  const token = options.token !== undefined ? options.token : tokenProvider();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
      credentials: 'omit',
    });
  } catch {
    throw new ApiError(503, { error: 'network_error' });
  } finally {
    clearTimeout(timer);
  }

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const gatewayThrottle = res.status === 429 && !(data as { error?: string } | null)?.error;
    if (gatewayThrottle && retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      return apiRequest<T>(path, { ...options, retries: retries - 1 });
    }
    throw new ApiError(res.status, (data ?? {}) as { error?: string; retryAfterSec?: number; requestId?: string });
  }
  return data as T;
}
