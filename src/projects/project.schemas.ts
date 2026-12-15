import { z } from 'zod';

export const projectSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export type ProjectSlug = z.infer<typeof projectSlugSchema>;
