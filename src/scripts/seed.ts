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
