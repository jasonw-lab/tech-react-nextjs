import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** Process-only liveness probe. Do not add dependency checks here. */
export function GET() {
  return NextResponse.json(
    {
      status: 'alive',
      version: process.env.npm_package_version ?? '0.1.0',
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
