'use client';

import { useRef, useCallback, useEffect, useMemo } from 'react';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import { useConnectionStore } from '../store/connection-store';

const logDebug = (...args: unknown[]) => {
  if (process.env.NODE_ENV === 'development') {
    // eslint-disable-next-line no-console
    console.log(...args);
  }
};

interface UseStompOptions {
  brokerURL: string;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
  reconnectDelay?: number;
  maxReconnectAttempts?: number;
  debug?: boolean;
}

interface SubscriptionRequest {
  destination: string;
  callback: (message: IMessage) => void;
}

export function useStomp(options: UseStompOptions) {
  const clientRef = useRef<Client | null>(null);
  const subscriptionsRef = useRef<Map<string, SubscriptionRequest>>(new Map());
  const activeSubscriptionsRef = useRef<Map<string, StompSubscription>>(new Map());
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const connectionGenerationRef = useRef(0);

  // Store callbacks in refs to avoid re-renders
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const { setConnected, setReconnectCount, incrementReconnectCount } = useConnectionStore();

  const stableOptions = useMemo(
    () => ({
      brokerURL: options.brokerURL,
      reconnectDelay: options.reconnectDelay ?? 15000,
      maxReconnectAttempts: options.maxReconnectAttempts ?? 3,
      debug: options.debug ?? false,
    }),
    [options.brokerURL, options.reconnectDelay, options.maxReconnectAttempts, options.debug]
  );

  // 接続チケットを取得してaccessTokenに交換
  const getConnectionToken = useCallback(async (): Promise<string | null> => {
    try {
      // 1. 短寿命チケットを取得
      const ticketResponse = await fetch('/api/auth/ws-ticket');
      if (!ticketResponse.ok) {
        console.error('WebSocket接続チケット取得失敗');
        return null;
      }
      const { ticket } = await ticketResponse.json();

      // 2. チケットをaccessTokenに交換
      const tokenResponse = await fetch('/api/ws/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket }),
      });
      if (!tokenResponse.ok) {
        console.error('WebSocket接続トークン交換失敗');
        return null;
      }
      const { token } = await tokenResponse.json();
      return token;
    } catch (error) {
      console.error('WebSocket認証エラー:', error);
      return null;
    }
  }, []);

  // Re-register every requested subscription after a new connection.
  const executeSubscriptions = useCallback(() => {
    if (!clientRef.current?.connected) return;

    for (const { destination, callback } of subscriptionsRef.current.values()) {
      if (activeSubscriptionsRef.current.has(destination)) continue;
      try {
        const subscription = clientRef.current.subscribe(destination, callback);
        activeSubscriptionsRef.current.set(destination, subscription);
        logDebug(`購読成功: ${destination}`);
      } catch (error) {
        console.error(`購読失敗(${destination}):`, error);
      }
    }
  }, []);

  const connect = useCallback(async () => {
    if (clientRef.current?.connected || clientRef.current?.active) {
      logDebug('既に接続中または接続処理中');
      return;
    }

    const generation = connectionGenerationRef.current;
    const token = await getConnectionToken();
    if (!token) {
      console.error('WebSocket接続失敗: トークン取得不可');
      return;
    }

    // A token request may resolve after StrictMode cleanup or an explicit reconnect.
    if (generation !== connectionGenerationRef.current || clientRef.current?.active) return;

    const client = new Client({
      brokerURL: stableOptions.brokerURL,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 0, // 自前で制御
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      debug: stableOptions.debug ? logDebug : () => {},
    });

    client.onConnect = () => {
      if (generation !== connectionGenerationRef.current) {
        void client.deactivate();
        return;
      }
      setConnected(true);
      setReconnectCount(0);
      logDebug('WebSocket接続確立');
      optionsRef.current.onConnect?.();

      executeSubscriptions();
    };

    client.onDisconnect = () => {
      setConnected(false);
      logDebug('WebSocket切断');
      optionsRef.current.onDisconnect?.();
    };

    client.onWebSocketClose = async (event) => {
      if (generation !== connectionGenerationRef.current) return;
      setConnected(false);
      activeSubscriptionsRef.current.clear();
      logDebug(`WebSocket Close: ${event?.code}`);

      // 再接続処理
      const reconnectCount = useConnectionStore.getState().reconnectCount;
      if (reconnectCount < stableOptions.maxReconnectAttempts) {
        incrementReconnectCount();
        logDebug(`再接続試行 (${reconnectCount + 1}/${stableOptions.maxReconnectAttempts})`);

        reconnectTimerRef.current = setTimeout(async () => {
          if (generation !== connectionGenerationRef.current) return;
          // 再接続時は新しいトークンを取得
          clientRef.current = null;
          await connect();
        }, stableOptions.reconnectDelay);
      }
    };

    client.onStompError = (frame) => {
      console.error('STOMP Error:', frame.headers, frame.body);
      optionsRef.current.onError?.(new Error(frame.body || 'STOMP Error'));
    };

    clientRef.current = client;
    client.activate();
  }, [
    getConnectionToken,
    stableOptions,
    setConnected,
    setReconnectCount,
    incrementReconnectCount,
    executeSubscriptions,
    // options is intentionally excluded - callbacks are stable via refs
  ]);

  const disconnect = useCallback(() => {
    connectionGenerationRef.current += 1;
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    // アクティブな購読を全て解除
    for (const subscription of activeSubscriptionsRef.current.values()) {
      subscription.unsubscribe();
    }
    activeSubscriptionsRef.current.clear();
    subscriptionsRef.current.clear();

    clientRef.current?.deactivate();
    clientRef.current = null;
    setConnected(false);
    setReconnectCount(0);
  }, [setConnected, setReconnectCount]);

  const reconnect = useCallback(async () => {
    connectionGenerationRef.current += 1;
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    const client = clientRef.current;
    clientRef.current = null;
    activeSubscriptionsRef.current.clear();
    setConnected(false);
    setReconnectCount(0);
    await client?.deactivate();
    await connect();
  }, [connect, setConnected, setReconnectCount]);

  // 購読登録（接続前でも呼び出し可能）
  const subscribe = useCallback((destination: string, callback: (message: IMessage) => void) => {
    subscriptionsRef.current.set(destination, { destination, callback });

    // Already-subscribed destinations retain their subscription and update the desired callback.
    if (activeSubscriptionsRef.current.has(destination)) {
      return;
    }

    if (clientRef.current?.connected) {
      // 接続済みなら即座に購読
      try {
        const subscription = clientRef.current.subscribe(destination, callback);
        activeSubscriptionsRef.current.set(destination, subscription);
        logDebug(`購読成功: ${destination}`);
      } catch (error) {
        console.error(`購読失敗(${destination}):`, error);
      }
    } else {
      // 未接続なら接続確立時にsubscriptionsRefから登録される
      logDebug(`購読保留: ${destination}`);
    }
  }, []);

  const unsubscribe = useCallback((destination: string) => {
    const subscription = activeSubscriptionsRef.current.get(destination);
    if (subscription) {
      subscription.unsubscribe();
      activeSubscriptionsRef.current.delete(destination);
    }
    subscriptionsRef.current.delete(destination);
  }, []);

  // コンポーネントアンマウント時にクリーンアップ
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  useEffect(() => {
    const resumeConnection = () => {
      if (document.visibilityState === 'hidden' || !navigator.onLine) return;
      if (!clientRef.current?.connected) void reconnect();
    };

    window.addEventListener('online', resumeConnection);
    document.addEventListener('visibilitychange', resumeConnection);
    return () => {
      window.removeEventListener('online', resumeConnection);
      document.removeEventListener('visibilitychange', resumeConnection);
    };
  }, [reconnect]);

  // Get isConnected at hook level (correct hook usage)
  const isConnected = useConnectionStore((state) => state.isConnected);

  return {
    connect,
    reconnect,
    disconnect,
    subscribe,
    unsubscribe,
    isConnected,
  };
}
