import { z } from 'zod';

export const projectSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export type ProjectSlug = z.infer<typeof projectSlugSchema>;

const imageSchema = z.object({
  url: z.string().trim().url(),
  alt: z.string().trim().min(1).max(160),
  caption: z.string().trim().max(240).optional(),
});

const stringList = z.array(z.string().trim().min(1).max(120)).default([]);

export const projectInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: projectSlugSchema,
  summary: z.string().trim().min(1).max(500),
  description: z.string().trim().max(5000).default(''),
  category: z.string().trim().max(80).optional(),
  role: z.string().trim().max(120).optional(),
  client: z.string().trim().max(120).optional(),
  year: z.number().int().min(1900).max(2200).optional(),
  duration: z.string().trim().max(80).optional(),
  startedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')),
  completedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')),
  status: z.string().trim().max(80).default('completed'),
  coverImage: imageSchema.optional(),
  gallery: z.array(imageSchema).max(30).default([]),
  technologies: stringList,
  stack: z.object({
    frontend: stringList, backend: stringList, database: stringList,
    infrastructure: stringList, tools: stringList,
  }).default({ frontend: [], backend: [], database: [], infrastructure: [], tools: [] }),
  libraries: stringList,
  features: stringList,
  highlights: stringList,
  challenges: stringList,
  outcomes: stringList,
  metrics: z.array(z.object({ label: z.string().trim().min(1).max(80), value: z.string().trim().min(1).max(80) })).default([]),
  githubUrl: z.string().url().optional().or(z.literal('')),
  githubUrls: z.array(z.string().url()).default([]),
  repositoryUrl: z.string().url().optional().or(z.literal('')),
  liveUrl: z.string().url().optional().or(z.literal('')),
  caseStudyUrl: z.string().url().optional().or(z.literal('')),
  order: z.number().int().default(0),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;
