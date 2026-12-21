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
    features: ['Project listing', 'ID-based project details', 'Health checks'],
    highlights: ['Thin controllers', 'Validated request parameters'],
    outcomes: ['A maintainable API boundary for the portfolio frontend'],
    order: 2,
    githubUrl: 'https://github.com/your-username/portfolio-api',
    featured: true,
    published: true,
  },
  {
    name: 'ChatApp',
    slug: 'chatapp',
    summary:
      'A full-stack, real-time direct messaging application with Google authentication, profile and media management, presence indicators, read and delivery receipts, and optional Gemini AI assistance.',
    description:
      'ChatApp is a private direct-messaging platform built around one-to-one conversations. It combines a Next.js user interface with an Express and Socket.IO backend, MongoDB persistence, Google OAuth authentication, signed Cloudinary media uploads, and a Gemini-powered assistant invoked with an @ai message mention. The implementation includes cursor-based pagination, unread counts, typing indicators, per-user conversation history clearing, delivery and read positions, and server-side authorization for every protected resource.',
    technologies: [
      'TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Node.js', 'Express',
      'Socket.IO', 'MongoDB', 'Mongoose', 'Google OAuth', 'JWT', 'Google Gemini',
      'Cloudinary', 'Vercel', 'Render',
    ],
    category: 'Real-time Communication',
    role: 'Full-stack developer',
    projectTypes: ['full-stack', 'ai-ml'],
    status: 'completed',
    featured: false,
    publicationStatus: 'draft',
    gallery: [],
    stack: {
      frontend: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Redux Toolkit', 'TanStack React Query', 'Axios', 'Socket.IO Client'],
      backend: ['Node.js', 'TypeScript', 'Express', 'Socket.IO', 'Zod', 'Pino', 'Google Auth Library'],
      database: ['MongoDB', 'Mongoose'],
      aiMl: ['Google Gemini', 'Google Gen AI SDK', 'Conversation-context prompting', 'Gemini fallback model'],
      infrastructure: ['Vercel', 'Render', 'MongoDB Atlas', 'Cloudinary'],
      tools: ['Vitest', 'Supertest', 'ESLint', 'npm', 'Git', 'Postman'],
    },
    libraries: [
      'Redux Toolkit', 'TanStack React Query', 'Axios', 'React Hook Form', 'Zod',
      'React Hook Form Resolvers', 'Radix UI', 'shadcn', 'Lucide React',
      'emoji-picker-react', 'Sonner', 'date-fns', 'Helmet', 'Pino',
      'express-rate-limit', 'Vitest', 'Supertest', 'Google Auth Library',
      'Google Gen AI SDK',
    ],
    features: ['Google sign-in', 'Direct conversations', 'Real-time messaging', 'Read and delivery receipts', 'Presence awareness', 'Gemini AI assistant', 'Profile and media management', 'Per-user chat clearing'],
    highlights: ['Cursor-based pagination', 'Rotating refresh sessions', 'Idempotent message sends', 'Signed Cloudinary uploads'],
    outcomes: ['An implemented, test-covered full-stack messaging application'],
    links: [
      { label: 'Live Demo', url: 'https://chatapp-ten-blush.vercel.app', type: 'live-demo' },
    ],
    architecture: {
      overview: 'ChatApp uses a decoupled Next.js frontend and Node.js API/realtime server. The browser communicates with versioned HTTP endpoints for users, conversations, authentication, and uploads, and with Socket.IO for live chat events.',
      frontend: 'Next.js App Router renders the landing, sign-in, and chat experiences. TanStack React Query manages server state, Redux Toolkit manages shared UI state, Axios handles HTTP requests, and Socket.IO Client handles realtime events.',
      backend: 'A single Express application and Node HTTP server expose REST routes and attach Socket.IO. The server validates environment variables and request payloads, connects to MongoDB before listening, applies security middleware, and authorizes membership for protected chat operations.',
      database: 'MongoDB stores users, direct conversations, conversation memberships, messages, authentication sessions, delivery positions, read positions, and per-member history clearing timestamps.',
      integrations: 'Google OAuth provides account identity. The Google Gen AI SDK invokes Gemini. Cloudinary provides signed direct uploads for avatars and chat media. Vercel hosts the client and Render hosts the backend.',
      decisions: 'Bearer access tokens are used for both HTTP and Socket.IO instead of authentication cookies. Refresh-token secrets are stored as hashes and rotated, with replay reuse revocation. Message sends use unique client identifiers for idempotency. Cursor pagination uses timestamps and identifiers.',
      diagramUrl: undefined,
      diagramAlt: undefined,
    },
    problemSolution: {
      problemStatement: 'Users needed a focused direct-messaging experience that combines secure account access, persistent conversations, real-time updates, media sharing, and modern chat status feedback without relying on a broad social feed.',
      proposedSolution: 'ChatApp separates the Next.js client from a TypeScript Express and Socket.IO service. MongoDB stores users, sessions, conversations, memberships, messages, and read or delivery positions. Google OAuth establishes identity, bearer tokens protect HTTP and socket operations, and Socket.IO delivers live messages and presence updates.',
      targetAudience: 'People who need private one-to-one conversations.',
      whyBuilt: 'The project implements a complete real-time chat system for learning and portfolio purposes, with emphasis on authentication, authorization, realtime event handling, database modeling, and third-party integrations.',
    },
    projectOutcomes: 'The repository contains an implemented and test-covered full-stack messaging application with authentication, direct conversations, realtime events, media uploads, AI-assisted responses, and deployment configuration for Vercel and Render.',
    achievements: '',
    lessonsLearned: 'The implementation demonstrates the need to treat authentication state, message position, and realtime state as server-authoritative concerns. It also separates socket delivery from durable persistence and documents the infrastructure boundaries of in-memory presence and Socket.IO scaling.',
    featureDetails: [
      { title: 'Google Sign-In', description: 'Supports Google OAuth with verified identity profiles, short-lived bearer access tokens, rotating refresh tokens, session revocation, and automatic frontend session restoration.', icon: 'ShieldCheck' },
      { title: 'Direct Conversations', description: 'Users can search registered people, open or create a direct conversation, browse recent conversations, and use cursor-based pagination to load older messages.', icon: 'Users' },
      { title: 'Real-Time Messaging', description: 'Messages are persisted before realtime delivery, acknowledged by the server, retried safely through client message identifiers, and protected against duplicate sends.', icon: 'MessageCircle' },
      { title: 'Delivery, Read, and Typing Status', description: 'The interface distinguishes sent, delivered, and read messages and shows throttled, member-authorized typing indicators with automatic expiry.', icon: 'CheckCheck' },
      { title: 'Presence Awareness', description: 'Users can see when conversation participants are online or offline across the active socket connections in the current server process.', icon: 'Circle' },
      { title: 'Gemini AI Assistant', description: 'Messages beginning with @ai can invoke Gemini. The backend sends bounded recent conversation context, strips the assistant mention from normal context, persists the assistant reply, and supports a fallback Gemini model for retryable provider failures.', icon: 'Bot' },
      { title: 'Profiles and Media', description: 'Users can update display names and avatars, upload JPG, PNG, or WebP avatars, and share images or MP4 videos through signed Cloudinary uploads with server-side ownership and format verification.', icon: 'Camera' },
      { title: 'Per-User Chat Clearing', description: 'A member can clear their visible conversation history while preserving the other participant copy of the same conversation.', icon: 'Trash2' },
    ],
    challengeDetails: [
      { title: 'Secure OAuth and Session Lifecycle', problem: 'The application needed a browser authentication flow that survives refreshes while limiting the lifetime and misuse of bearer tokens.', solution: 'Implemented signed OAuth state, 15-minute access tokens, 30-day rotating refresh sessions, refresh-token hashing, replay detection, account status checks, and logout session revocation.', technicalExplanation: 'MongoDB stores refresh-session metadata and hashed token values rather than plaintext refresh tokens.' },
      { title: 'Reliable Realtime Message Delivery', problem: 'Network retries or duplicate Socket.IO events could otherwise create duplicate messages or expose an acknowledgement that does not correspond to persisted data.', solution: 'Messages are persisted before broadcast, and each sender-conversation-client identifier pair is unique. Retries with matching content acknowledge an existing message without inserting duplicates.', technicalExplanation: 'The backend returns structured acknowledgement payloads and rejects retries that reuse an identifier with different content or invalid message fields.' },
      { title: 'Monotonic Read and Delivery Receipts', problem: 'Out-of-order or repeated read acknowledgements could move a users status backward or incorrectly mark invisible messages.', solution: 'Server-side validation restricts receipts to visible incoming messages and updates timestamps and message identifiers only when they advance the recipient position.', technicalExplanation: 'Conversation membership, clearing timestamps, message visibility, and timestamp-plus-ObjectId ordering are checked before updating receipt state.' },
    ],
    futureImprovements: [
      { title: 'Add Shared Presence Infrastructure', description: 'Move presence and typing coordination to shared infrastructure and add a compatible Socket.IO adapter for multiple backend instances.', priority: 'high' },
      { title: 'Persist Event Delivery Semantics', description: 'Add more explicit reconnect replay or durable delivery semantics so transient Socket.IO events can be recovered consistently.', priority: 'medium' },
      { title: 'Use Distributed Rate Limiting', description: 'Replace or augment process-local request limiting with shared rate-limit storage for horizontally scaled deployments.', priority: 'medium' },
      { title: 'Expand Automated End-to-End Coverage', description: 'Add broader browser and deployed-environment testing for OAuth, Socket.IO reconnection, uploads, and cross-user realtime flows.', priority: 'medium' },
      { title: 'Introduce Retrieval or Knowledge Sources', description: 'If Gemini is intended to answer from project-specific or private knowledge, add a retrieval layer and clearly define grounding, source access, and data retention policies.', priority: 'low' },
    ],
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

  await Project.updateMany({ slug: null }, { $unset: { slug: '' } });

  for (const project of projects) {
    await Project.updateOne(
      { name: project.name },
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
