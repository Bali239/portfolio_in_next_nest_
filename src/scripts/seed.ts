import mongoose from 'mongoose';
import { ProjectSchema } from '../projects/project.schema.js';

const projects = [
  {
    name: 'Portfolio Platform',
    slug: 'portfolio-platform',
    summary:
      'A full-stack portfolio experience built with Next.js, NestJS, TypeScript, and MongoDB.',
    description:
      'A modular monorepo with a server-rendered public frontend and a typed REST API backed by MongoDB.',
    technologies: ['Next.js', 'NestJS', 'MongoDB', 'TypeScript', 'Tailwind CSS'],
    category: 'Web platform',
    role: 'Full-stack developer',
    year: 2026,
    status: 'in-progress',
    coverImage: {
      url: 'https://images.unsplash.com/photo-1558655146-d09347e92766',
      alt: 'Portfolio interface displayed on a laptop',
    },
    stack: {
      frontend: ['Next.js', 'React', 'Tailwind CSS'],
      backend: ['NestJS', 'Node.js'],
      database: ['MongoDB'],
      infrastructure: ['Docker'],
      tools: ['TypeScript', 'Git'],
    },
    libraries: ['Mongoose', 'Zod', 'Framer Motion'],
    features: ['Project showcase', 'Responsive design', 'REST API'],
    highlights: ['Typed end-to-end project data', 'Reusable project detail pages'],
    outcomes: ['A consistent content model for every portfolio project'],
    metrics: [{ label: 'API response', value: 'JSON' }],
    order: 1,
    githubUrl: 'https://github.com/your-username/portfolio-platform',
    liveUrl: 'https://example.com',
    featured: true,
    published: true,
  },
  {
    name: 'Portfolio REST API',
    slug: 'portfolio-rest-api',
    summary:
      'A modular API for managing and presenting portfolio projects with health checks and OpenAPI docs.',
    description:
      'Built around thin controllers, Mongoose-backed services, Zod request validation, and production-ready HTTP middleware.',
    technologies: ['NestJS', 'Mongoose', 'MongoDB', 'Zod', 'Swagger'],
    category: 'Backend API',
    role: 'Backend developer',
    year: 2026,
    status: 'completed',
    stack: {
      frontend: [],
      backend: ['NestJS', 'Node.js'],
      database: ['MongoDB'],
      infrastructure: ['Docker'],
      tools: ['TypeScript', 'Swagger'],
    },
    libraries: ['Mongoose', 'Zod'],
    features: ['Project listing', 'Slug-based project details', 'Health checks'],
    highlights: ['Thin controllers', 'Validated request parameters'],
    outcomes: ['A maintainable API boundary for the portfolio frontend'],
    order: 2,
    githubUrl: 'https://github.com/your-username/portfolio-api',
    featured: true,
    published: true,
  },
  {
    name: 'Developer Workspace',
    slug: 'developer-workspace',
    summary:
      'A focused development workspace for building and evolving a full-stack portfolio over time.',
    description:
      'An agile foundation with separate frontend and backend applications, local database tooling, and incremental feature delivery.',
    technologies: ['Next.js', 'NestJS', 'Docker', 'MongoDB'],
    category: 'Developer tooling',
    role: 'Full-stack developer',
    year: 2026,
    status: 'completed',
    stack: {
      frontend: ['Next.js'],
      backend: ['NestJS'],
      database: ['MongoDB'],
      infrastructure: ['Docker'],
      tools: ['Git'],
    },
    libraries: [],
    features: ['Separate client and server applications', 'Local development tooling'],
    highlights: ['Clear feature-oriented project structure'],
    outcomes: ['A foundation for shipping portfolio features incrementally'],
    order: 3,
    featured: false,
    published: true,
  },
];

async function seed() {
  const mongoUri =
    process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/portfolio';

  await mongoose.connect(mongoUri);

  const Project = mongoose.model(
    'SeedProject',
    ProjectSchema,
    'projects',
  );

  for (const project of projects) {
    await Project.updateOne(
      { slug: project.slug },
      { $set: project },
      { upsert: true },
    );
  }

  await mongoose.disconnect();
  console.log(`Seeded ${projects.length} portfolio projects`);
}

seed().catch((error: unknown) => {
  console.error('Database seed failed', error);
  process.exitCode = 1;
});
