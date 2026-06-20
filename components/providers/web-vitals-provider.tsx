'use client';

import { useReportWebVitals } from 'next/web-vitals';

export function WebVitalsProvider() {
  useReportWebVitals((metric) => {
    if (process.env.NODE_ENV === 'production') {
      // 本番環境では analytics サービスへ送信（例: Sentry, Datadog, Google Analytics 等）
    }

    console.log('[WebVitals]', metric);
  });

  return null;
}
