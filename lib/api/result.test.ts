import assert from 'node:assert/strict';
import test from 'node:test';
import { BackendApiError, statusFromApiCode, unwrapApiResponse } from './result';

test('unwrapApiResponse returns the Result payload data', async () => {
  const response = new Response(JSON.stringify({ code: '00000', msg: 'ok', data: { id: 42 } }), {
    headers: { 'content-type': 'application/json' },
  });

  await assert.doesNotReject(async () => {
    assert.deepEqual(await unwrapApiResponse<{ id: number }>(response), { id: 42 });
  });
});

test('unwrapApiResponse maps a failed Result code to a typed error', async () => {
  const response = new Response(JSON.stringify({ code: 'F0001', msg: 'Forbidden', data: null }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });

  await assert.rejects(
    () => unwrapApiResponse(response),
    (error: unknown) => {
      assert.ok(error instanceof BackendApiError);
      assert.equal(error.status, 403);
      assert.equal(error.code, 'F0001');
      return true;
    }
  );
});

test('statusFromApiCode preserves the API status mapping', () => {
  assert.equal(statusFromApiCode('A1000'), 401);
  assert.equal(statusFromApiCode('F1000'), 403);
  assert.equal(statusFromApiCode('B1000'), 404);
  assert.equal(statusFromApiCode('C1000'), 409);
});
