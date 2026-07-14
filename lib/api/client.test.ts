import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import { fetchApi } from './client';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test('fetchApi shares one refresh request across concurrent 401 responses', async () => {
  let resourceRequests = 0;
  let refreshRequests = 0;

  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url === '/api/auth/refresh') {
      refreshRequests += 1;
      return new Response(null, { status: 204 });
    }

    resourceRequests += 1;
    if (resourceRequests <= 2) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'content-type': 'application/json' },
    });
  }) as typeof fetch;

  const [first, second] = await Promise.all([
    fetchApi<{ ok: boolean }>('/api/proxy/api/v1/products'),
    fetchApi<{ ok: boolean }>('/api/proxy/api/v1/stores'),
  ]);

  assert.deepEqual(first, { ok: true });
  assert.deepEqual(second, { ok: true });
  assert.equal(refreshRequests, 1);
});
