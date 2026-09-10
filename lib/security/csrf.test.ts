import test from 'node:test';
import assert from 'node:assert/strict';
import { generateCsrfToken, getCsrfCookieName, getCsrfHeaderName, verifyCsrfTokens } from './csrf';

test('generateCsrfToken creates a 64-character hexadecimal token', () => {
  const token1 = generateCsrfToken();
  const token2 = generateCsrfToken();

  assert.equal(token1.length, 64);
  assert.equal(token2.length, 64);
  assert.match(token1, /^[0-9a-f]{64}$/);
  assert.notEqual(token1, token2);
});

test('getCsrfCookieName and getCsrfHeaderName return standard names', () => {
  assert.equal(getCsrfCookieName(), 'csrf_token');
  assert.equal(getCsrfHeaderName(), 'x-csrf-token');
});

test('verifyCsrfTokens validates matching tokens securely', () => {
  const token = generateCsrfToken();
  assert.equal(verifyCsrfTokens(token, token), true);
});

test('verifyCsrfTokens rejects mismatched, missing or malformed tokens', () => {
  const token1 = generateCsrfToken();
  const token2 = generateCsrfToken();

  assert.equal(verifyCsrfTokens(token1, token2), false);
  assert.equal(verifyCsrfTokens(token1, undefined), false);
  assert.equal(verifyCsrfTokens(undefined, token1), false);
  assert.equal(verifyCsrfTokens('', ''), false);
  assert.equal(verifyCsrfTokens(token1, token1.slice(0, 32)), false);
});
