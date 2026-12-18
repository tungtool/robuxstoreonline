/** Server-only ShouldCare API adapter. Never import this module in a client component. */
const baseUrl = (process.env.SHOULDCARE_BASE_URL || 'https://shopshouldcare.com/api/v1').replace(/\/$/, '');

export class ShouldCareError extends Error {
  constructor(message: string, public status?: number) { super(message); this.name = 'ShouldCareError'; }
}

export async function shouldCareRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const key = process.env.SHOULDCARE_API_KEY;
  if (!key) throw new ShouldCareError('ShouldCare API key is not configured.');
  if (!path.startsWith('/')) throw new ShouldCareError('Invalid API path.');
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...init.headers },
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  });
  const body = await response.text();
  if (!response.ok) throw new ShouldCareError(`Provider request failed (${response.status}).`, response.status);
  try { return JSON.parse(body) as T; } catch { throw new ShouldCareError('Provider returned an invalid JSON response.'); }
}

export const shouldCare = {
  rates: () => shouldCareRequest<unknown>('/rates?supplier=1&plus_supplier=1'),
  stock120h: () => shouldCareRequest<unknown>('/stock?supplier=1'),
  stockPlus: () => shouldCareRequest<unknown>('/stock?service=plus&supplier=1'),
  user: (username: string) => shouldCareRequest<unknown>(`/roblox/user?username=${encodeURIComponent(username)}`),
  gamepasses: (username: string) => shouldCareRequest<unknown>(`/roblox/gamepasses?username=${encodeURIComponent(username)}`),
  orderStatus: (code: string) => shouldCareRequest<unknown>(`/orders/status?order_code=${encodeURIComponent(code)}`),
};

/** Order submission intentionally remains gated until distribution authorization is verified. */
export function assertAuthorizedRobuxDistribution() {
  if (process.env.ROBUX_SALES_ENABLED !== 'true') {
    throw new ShouldCareError('Robux distribution is disabled until valid distribution authorization is verified.');
  }
}
