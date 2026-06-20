import { z } from 'zod';

const clientSchema = z.object({
  NEXT_PUBLIC_WS_ENDPOINT: z.string().url(),
  NEXT_PUBLIC_MOCK_API: z.enum(['true', 'false']).optional().default('false'),
  NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional(),
});

function parseClientEnv() {
  const parsed = clientSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error('❌ Invalid client environment variables:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid client environment variables');
  }

  return parsed.data;
}

export const clientEnv = parseClientEnv();
