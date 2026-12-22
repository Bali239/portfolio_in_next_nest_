import { z } from 'zod';

export const SKILL_PROFICIENCIES = ['Beginner', 'Intermediate', 'Advanced', 'Expert'] as const;

const projectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Each project must be a valid project ID.');

export const skillInputSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required.').max(100),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Enter a URL-friendly slug.').optional(),
  category: z.string().trim().min(1, 'Category is required.').max(80),
  description: z.string().trim().max(2000).optional(),
  logo: z.string().url('Logo must be a valid URL.').max(2048).optional(),
  proficiency: z.enum(SKILL_PROFICIENCIES),
  experience: z.string().trim().max(80).optional(),
  concepts: z.array(z.string().trim().min(1).max(100)).max(40).default([]),
  projects: z.array(projectIdSchema).max(100).default([]),
  featured: z.boolean().default(false),
  displayOrder: z.number().int().min(0).max(100000).default(0),
  isPublished: z.boolean().default(false),
}).strict();

export type SkillInput = z.infer<typeof skillInputSchema>;
