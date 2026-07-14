import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import { refreshAccessToken } from './refresh';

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
        data: { accessToken: 'access', refreshToken: 'rotated', tokenType: 'Bearer', expiresIn: 900 },
      }),
      { headers: { 'content-type': 'application/json' } }
    );
  }) as typeof fetch;

  const token = await refreshAccessToken('https://api.example.test/api/v1', 'old token');

  assert.equal(requestUrl, 'https://api.example.test/api/v1/auth/refresh-token?refreshToken=old%20token');
  assert.equal(token?.accessToken, 'access');
  assert.equal(token?.refreshToken, 'rotated');
});
