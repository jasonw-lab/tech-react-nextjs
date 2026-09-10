import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import { fetchApi, sanitizeRedirectPath, ApiError, resetCsrfTokenForTesting } from './client';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  resetCsrfTokenForTesting();
});

test('fetchApi shares one refresh request across concurrent 401 responses', async () => {
  let resourceRequests = 0;
  let refreshRequests = 0;

  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url === '/api/auth/refresh') {
      refreshRequests += 1;
      return new Response(null, { status: 200 });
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

test('fetchApi retries a GET once after a network error', async () => {
  let requests = 0;
  globalThis.fetch = (async () => {
    requests += 1;
    if (requests === 1) throw new TypeError('fetch failed');
    return new Response(JSON.stringify({ ok: true }));
  }) as typeof fetch;

  assert.deepEqual(await fetchApi<{ ok: boolean }>('/api/proxy/api/v1/products'), { ok: true });
  assert.equal(requests, 2);
});

test('fetchApi never retries a mutation after a network error', async () => {
  let requests = 0;
  globalThis.fetch = (async (input: string | URL | Request) => {
    requests += 1;
    if (String(input) === '/api/auth/csrf') {
      return new Response(JSON.stringify({ token: 'csrf-token' }));
    }
    throw new TypeError('fetch failed');
  }) as typeof fetch;

  await assert.rejects(() =>
    fetchApi('/api/proxy/api/v1/inventory', {
      method: 'POST',
      body: { quantity: 1 },
    })
  );
  assert.equal(requests, 2, 'one CSRF request and one mutation request');
});

test('fetchApi never retries a request cancelled by the caller', async () => {
  const controller = new AbortController();
  let requests = 0;
  globalThis.fetch = (async () => {
    requests += 1;
    controller.abort();
    throw new DOMException('Aborted', 'AbortError');
  }) as typeof fetch;

  await assert.rejects(() =>
    fetchApi('/api/proxy/api/v1/products', {
      signal: controller.signal,
    })
  );
  assert.equal(requests, 1);
});

test('sanitizeRedirectPath allows safe relative screen paths and rejects API or absolute URLs', () => {
  assert.equal(sanitizeRedirectPath('/ja/dashboard'), '/ja/dashboard');
  assert.equal(sanitizeRedirectPath('/ja/products?tab=active'), '/ja/products?tab=active');
  assert.equal(sanitizeRedirectPath('/api/proxy/v1/products'), '/');
  assert.equal(sanitizeRedirectPath('https://evil.com'), '/');
  assert.equal(sanitizeRedirectPath('//evil.com'), '/');
  assert.equal(sanitizeRedirectPath('javascript:alert(1)'), '/');
});

test('fetchApi handles delayed 401 without triggering a duplicate refresh when token generation advances', async () => {
  let refreshRequests = 0;
  let resourceAAttempts = 0;
  let resourceBAttempts = 0;

  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url === '/api/auth/refresh') {
      refreshRequests += 1;
      return new Response(null, { status: 200 });
    }

    if (url.includes('resource-a')) {
      resourceAAttempts += 1;
      if (resourceAAttempts === 1) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
      }
      return new Response(JSON.stringify({ resource: 'A', ok: true }), {
        headers: { 'content-type': 'application/json' },
      });
    }

    if (url.includes('resource-b')) {
      resourceBAttempts += 1;
      if (resourceBAttempts === 1) {
        // Delay response B until after refresh completes
        await new Promise((r) => setTimeout(r, 20));
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
      }
      return new Response(JSON.stringify({ resource: 'B', ok: true }), {
        headers: { 'content-type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'content-type': 'application/json' },
    });
  }) as typeof fetch;

  // Launch A and B concurrently
  const resA = fetchApi<{ resource: string }>('/api/proxy/resource-a');
  const resB = fetchApi<{ resource: string }>('/api/proxy/resource-b');

  const [outA, outB] = await Promise.all([resA, resB]);

  assert.deepEqual(outA, { resource: 'A', ok: true });
  assert.deepEqual(outB, { resource: 'B', ok: true });
  assert.equal(refreshRequests, 1, 'Only exactly 1 refresh should occur despite delayed 401');
});

test('fetchApi throws 401 when refresh endpoint rejects with invalid_session', async () => {
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url === '/api/auth/refresh') {
      return new Response(JSON.stringify({ error: 'invalid_grant' }), { status: 401 });
    }
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }) as typeof fetch;

  await assert.rejects(
    () => fetchApi('/api/proxy/api/v1/products'),
    (err: unknown) =>
      err instanceof ApiError && err.status === 401 && err.code === 'INVALID_SESSION'
  );
});

test('fetchApi throws 503 when refresh endpoint fails with temporary backend error', async () => {
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url === '/api/auth/refresh') {
      return new Response(JSON.stringify({ error: 'service unavailable' }), { status: 503 });
    }
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }) as typeof fetch;

  await assert.rejects(
    () => fetchApi('/api/proxy/api/v1/products'),
    (err: unknown) =>
      err instanceof ApiError && err.status === 503 && err.code === 'AUTH_TEMPORARILY_UNAVAILABLE'
  );
});

test('fetchApi terminates without infinite refresh if retry request also returns 401', async () => {
  let refreshCount = 0;
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url === '/api/auth/refresh') {
      refreshCount += 1;
      return new Response(null, { status: 200 });
    }
    // Always returns 401 even after retry
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }) as typeof fetch;

  await assert.rejects(
    () => fetchApi('/api/proxy/api/v1/products'),
    (err: unknown) => err instanceof ApiError && err.status === 401
  );
  assert.equal(refreshCount, 1, 'Refresh should only be attempted once, not looped');
});

test('fetchApi retries mutation once with fresh token upon 403 CSRF_INVALID', async () => {
  let csrfRequests = 0;
  let mutationAttempts = 0;

  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url === '/api/auth/csrf') {
      csrfRequests += 1;
      return new Response(JSON.stringify({ token: `csrf-token-${csrfRequests}` }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }

    if (url.includes('mutation-target')) {
      mutationAttempts += 1;
      if (mutationAttempts === 1) {
        return new Response(JSON.stringify({ error: 'Invalid CSRF token', code: 'CSRF_INVALID' }), {
          status: 403,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'content-type': 'application/json' },
    });
  }) as typeof fetch;

  const res = await fetchApi<{ success: boolean }>('/api/proxy/mutation-target', {
    method: 'POST',
    body: { test: true },
  });

  assert.deepEqual(res, { success: true });
  assert.equal(csrfRequests, 2, 'Initial CSRF request + forced refresh after 403 CSRF_INVALID');
  assert.equal(mutationAttempts, 2, 'Mutation attempted twice (initial + retry)');
});

test('fetchApi does NOT retry 403 when error code is not CSRF_INVALID (e.g. FORBIDDEN)', async () => {
  let csrfRequests = 0;
  let mutationAttempts = 0;

  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url === '/api/auth/csrf') {
      csrfRequests += 1;
      return new Response(JSON.stringify({ token: 'csrf-token-1' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }

    if (url.includes('forbidden-target')) {
      mutationAttempts += 1;
      return new Response(
        JSON.stringify({ error: 'Permission denied', code: 'PERMISSION_DENIED' }),
        { status: 403, headers: { 'content-type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ ok: true }));
  }) as typeof fetch;

  await assert.rejects(
    () =>
      fetchApi('/api/proxy/forbidden-target', {
        method: 'POST',
        body: { test: true },
      }),
    (err: unknown) =>
      err instanceof ApiError && err.status === 403 && err.code === 'PERMISSION_DENIED'
  );

  assert.equal(csrfRequests, 1, 'Initial CSRF request only, no forced refresh');
  assert.equal(mutationAttempts, 1, 'Mutation attempted only once, not retried for non-CSRF 403');
});
