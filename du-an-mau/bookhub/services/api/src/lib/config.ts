import { z } from 'zod';

const Env = z.object({
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  JWT_SECRET: z.string().min(16),
  WORKER_TOKEN: z.string().min(16),
  PORT: z.coerce.number().default(4000),
  PUBLIC_URL: z.string().url().default('http://localhost:8080'),
  STORAGE_DIR: z.string().default('storage'),
});

export const config = Env.parse(process.env);
