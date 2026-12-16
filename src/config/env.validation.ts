import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGO_URI: z
    .string()
    .min(1)
    .default('mongodb://127.0.0.1:27017/portfolio'),
  FRONTEND_URL: z.string().default('http://localhost:3000'),
  ADMIN_API_TOKEN: z.string().min(24).optional(),
  OBSERVE_APP_KEY: z.string().optional(),
  OBSERVE_APP_SECRET: z.string().optional(),
});

export type Environment = z.infer<typeof envSchema>;

export function validateEnvironment(environment: Record<string, unknown>) {
  return envSchema.parse(environment);
}
