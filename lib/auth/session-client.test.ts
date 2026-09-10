import test, { beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  getLoginUrl,
  isLoginPage,
  publishSessionEvent,
  SESSION_CHANNEL_NAME,
  SESSION_STORAGE_KEY,
} from './session-client';

const originalWindow = globalThis.window;

beforeEach(() => {
  // Setup standard browser window mock
  (globalThis as unknown as { window: unknown }).window = {
    location: {
      pathname: '/login',
      replace: () => {},
    },
  };
});

afterEach(() => {
  (globalThis as unknown as { window: unknown }).window = originalWindow;
});

test('getLoginUrl returns correct localized login paths', () => {
  window.location.pathname = '/ja/dashboard';
  assert.equal(getLoginUrl(), '/login'); // 'ja' is defaultLocale, returns /login

  window.location.pathname = '/en/products';
  assert.equal(getLoginUrl(), '/en/login');

  window.location.pathname = '/dashboard';
  assert.equal(getLoginUrl(), '/login');
});

test('isLoginPage identifies login paths accurately', () => {
  window.location.pathname = '/login';
  assert.equal(isLoginPage(), true);

  window.location.pathname = '/ja/login';
  assert.equal(isLoginPage(), true);

  window.location.pathname = '/en/login/';
  assert.equal(isLoginPage(), true);

  window.location.pathname = '/dashboard';
  assert.equal(isLoginPage(), false);

  window.location.pathname = '/products/login-history';
  assert.equal(isLoginPage(), false);
});

test('publishSessionEvent uses BroadcastChannel when available', () => {
  let postedMessage: unknown = null;
  let closed = false;

  let channelName = '';
  class MockBroadcastChannel {
    name: string;
    constructor(name: string) {
      this.name = name;
      channelName = name;
    }
    postMessage(data: unknown) {
      postedMessage = data;
    }
    close() {
      closed = true;
    }
  }

  (globalThis as unknown as { BroadcastChannel: unknown }).BroadcastChannel = MockBroadcastChannel;
  (window as unknown as { BroadcastChannel: unknown }).BroadcastChannel = MockBroadcastChannel;

  publishSessionEvent({ type: 'logout', timestamp: 12345 });

  assert.equal(channelName, SESSION_CHANNEL_NAME);
  assert.deepEqual(postedMessage, { type: 'logout', timestamp: 12345 });
  assert.equal(closed, true);
});

test('publishSessionEvent falls back to localStorage when BroadcastChannel is unavailable', () => {
  delete (globalThis as unknown as { BroadcastChannel?: unknown }).BroadcastChannel;
  delete (window as unknown as { BroadcastChannel?: unknown }).BroadcastChannel;

  let storedKey = '';
  let storedValue = '';
  const mockLocalStorage = {
    setItem: (key: string, val: string) => {
      storedKey = key;
      storedValue = val;
    },
  };
  (globalThis as unknown as { localStorage: unknown }).localStorage = mockLocalStorage;

  publishSessionEvent({ type: 'activity', timestamp: 99999 });

  assert.equal(storedKey, SESSION_STORAGE_KEY);
  assert.equal(storedValue, JSON.stringify({ type: 'activity', timestamp: 99999 }));
});
