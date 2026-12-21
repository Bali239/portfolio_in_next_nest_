import { z } from 'zod';
import { PROJECT_TYPES } from './project.types.js';

const imageSchema = z.object({
  url: z.string().trim().refine((value) => /^https?:\/\//i.test(value) || value.startsWith('/'), 'Image URL must be an HTTP(S) URL or client-relative path'),
  alt: z.string().trim().min(1).max(160),
  caption: z.string().trim().max(240).optional(),
  order: z.number().int().min(0).optional(),
});

const stringList = z.array(z.string().trim().min(1).max(120)).default([]);

export const projectInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional().or(z.literal('')),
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
  projectTypes: z.array(z.enum(PROJECT_TYPES))
    .max(PROJECT_TYPES.length)
    .refine((types) => new Set(types).size === types.length, 'Project types must be unique')
    .default([]),
  featured: z.boolean().default(false),
  publicationStatus: z.enum(['draft', 'published']).default('published'),
  coverImage: imageSchema.optional(),
  gallery: z.array(imageSchema).max(30).default([]),
  technologies: stringList,
  stack: z.object({
    frontend: stringList, backend: stringList, database: stringList, aiMl: stringList,
    infrastructure: stringList, tools: stringList,
  }).default({ frontend: [], backend: [], database: [], aiMl: [], infrastructure: [], tools: [] }),
  libraries: stringList,
  features: stringList,
  highlights: stringList,
  challenges: stringList,
  outcomes: stringList,
  metrics: z.array(z.object({ label: z.string().trim().min(1).max(80), value: z.string().trim().min(1).max(80), description: z.string().trim().max(240).optional() })).max(30).default([]),
  links: z.array(z.object({ label: z.string().trim().min(1).max(100), url: z.string().url(), type: z.string().trim().min(1).max(60) })).max(30).default([]),
  architecture: z.object({ overview: z.string().trim().max(5000).default(''), diagramUrl: z.string().trim().refine((value) => !value || /^https?:\/\//i.test(value) || value.startsWith('/'), 'Diagram URL must be an HTTP(S) URL or client-relative path').optional().or(z.literal('')), diagramAlt: z.string().trim().max(160).optional(), frontend: z.string().trim().max(3000).default(''), backend: z.string().trim().max(3000).default(''), database: z.string().trim().max(3000).default(''), integrations: z.string().trim().max(3000).default(''), decisions: z.string().trim().max(3000).default('') }).default({ overview: '', frontend: '', backend: '', database: '', integrations: '', decisions: '' }),
  problemSolution: z.object({ problemStatement: z.string().trim().max(3000).default(''), proposedSolution: z.string().trim().max(3000).default(''), targetAudience: z.string().trim().max(1000).default(''), whyBuilt: z.string().trim().max(3000).default('') }).default({ problemStatement: '', proposedSolution: '', targetAudience: '', whyBuilt: '' }),
  projectOutcomes: z.string().trim().max(5000).default(''),
  achievements: z.string().trim().max(5000).default(''),
  lessonsLearned: z.string().trim().max(5000).default(''),
  featureDetails: z.array(z.object({ title: z.string().trim().min(1).max(120), description: z.string().trim().min(1).max(500), icon: z.string().trim().max(80).optional() })).max(50).default([]),
  challengeDetails: z.array(z.object({ title: z.string().trim().min(1).max(160), problem: z.string().trim().min(1).max(1000), solution: z.string().trim().min(1).max(1000), technicalExplanation: z.string().trim().max(2000).optional() })).max(30).default([]),
  futureImprovements: z.array(z.object({ title: z.string().trim().min(1).max(160), description: z.string().trim().min(1).max(1000), priority: z.enum(['low', 'medium', 'high']).optional() })).max(30).default([]),
  githubUrl: z.string().url().optional().or(z.literal('')),
  githubUrls: z.array(z.string().url()).default([]),
  repositoryUrl: z.string().url().optional().or(z.literal('')),
  liveUrl: z.string().url().optional().or(z.literal('')),
  caseStudyUrl: z.string().url().optional().or(z.literal('')),
}).refine((project) => !project.startedAt || !project.completedAt || project.startedAt <= project.completedAt, { path: ['completedAt'], message: 'Completion date must be on or after the start date' });

export type ProjectInput = z.infer<typeof projectInputSchema>;
