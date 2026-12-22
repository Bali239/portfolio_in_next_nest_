import { z } from 'zod';

const projectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Each project must be a valid project ID.');

export const skillInputSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required.').max(100),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Enter a URL-friendly slug.').optional(),
  category: z.string().trim().min(1, 'Category is required.').max(80),
  description: z.string().trim().max(2000).optional(),
  logo: z.string().url('Logo must be a valid URL.').max(2048).nullable().optional(),
  expertise: z.number().min(0).max(100).nullable().optional(),
  startedAt: z.iso.date().nullable().optional().refine((value) => !value || value <= new Date().toISOString().slice(0, 10), 'Start date cannot be in the future.'),
  concepts: z.array(z.string().trim().min(1).max(100)).max(40).default([]),
  projects: z.array(projectIdSchema).max(100).refine((projects) => new Set(projects).size === projects.length, 'Projects must not contain duplicates.').default([]),
  featured: z.boolean().default(false),
  displayOrder: z.number().int().min(0).max(100000).default(0),
  isPublished: z.boolean().default(false),
}).strict();

export type SkillInput = z.infer<typeof skillInputSchema>;
