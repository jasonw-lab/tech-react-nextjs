import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import { refreshAccessToken, refreshAccessTokenDetailed } from './refresh';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test('refreshAccessToken exchanges a refresh token without mutating browser state', async () => {
  let requestUrl = '';
  globalThis.fetch = (async (input: string | URL | Request) => {
    requestUrl = String(input);
    return new Response(
      JSON.stringify({
        code: '00000',
        data: {
          accessToken: 'access',
          refreshToken: 'rotated',
          tokenType: 'Bearer',
          expiresIn: 900,
        },
      }),
      { headers: { 'content-type': 'application/json' } }
    );
  }) as typeof fetch;

  const token = await refreshAccessToken('https://api.example.test/api/v1', 'old token');

  assert.equal(
    requestUrl,
    'https://api.example.test/api/v1/auth/refresh-token?refreshToken=old%20token'
  );
  assert.equal(token?.accessToken, 'access');
  assert.equal(token?.refreshToken, 'rotated');
});

test('refreshAccessTokenDetailed returns invalid_session when backend rejects with 401', async () => {
  globalThis.fetch = (async () => {
    return new Response(JSON.stringify({ error: 'invalid_grant' }), { status: 401 });
  }) as typeof fetch;

  const result = await refreshAccessTokenDetailed('https://api.example.test/api/v1', 'bad token');
  assert.equal(result.status, 'invalid_session');
});

test('refreshAccessTokenDetailed returns temporarily_unavailable when backend responds with 500', async () => {
  globalThis.fetch = (async () => {
    return new Response('Internal error', { status: 500 });
  }) as typeof fetch;

  const result = await refreshAccessTokenDetailed('https://api.example.test/api/v1', 'any token');
  assert.equal(result.status, 'temporarily_unavailable');
});

test('refreshAccessTokenDetailed returns temporarily_unavailable on network fetch exception', async () => {
  globalThis.fetch = (async () => {
    throw new TypeError('Failed to fetch');
  }) as typeof fetch;

  const result = await refreshAccessTokenDetailed('https://api.example.test/api/v1', 'any token');
  assert.equal(result.status, 'temporarily_unavailable');
});
