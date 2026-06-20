import 'server-only';
import { z } from 'zod';

const serverSchema = z.object({
  BACKEND_URL: z.string().url(),
  SENTRY_DSN: z.string().url().optional(),
  SENTRY_ORG: z.string().optional(),
  SENTRY_PROJECT: z.string().optional(),
  REDIS_URL: z.string().url().optional(),
  OPENAPI_SPEC_URL: z.string().url().optional(),
});

function parseServerEnv() {
  const parsed = serverSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error('❌ Invalid server environment variables:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid server environment variables');
  }

  return parsed.data;
}

export const serverEnv = parseServerEnv();
