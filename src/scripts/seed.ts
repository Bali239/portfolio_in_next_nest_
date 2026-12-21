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
  {
    name: 'CareerMate',
    slug: 'careermate',
    summary:
      'CareerMate is a full-stack AI career assistant that extracts CV information, maintains a consolidated career profile, evaluates CVs against job descriptions, and generates tailored DOCX and PDF CV versions.',
    description:
      'CareerMate combines CV document processing, structured profile management, Gemini-powered job analysis, and document generation in a web application with separate Next.js and Express projects. Users can upload PDF, DOC, and DOCX CVs, review extracted career information, maintain a master profile, scan a selected CV against a job description, and create tailored CV documents.\n\nThe implementation emphasizes evidence-based AI output, explicit data schemas, account-level ownership controls, refreshable authentication sessions, and preservation of manually edited profile information.',
    category: 'AI Career and CV Assistant',
    status: 'completed',
    projectTypes: ['full-stack'],
    featured: false,
    publicationStatus: 'draft',
    gallery: [],
    technologies: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'MongoDB',
      'Mongoose',
      'Google Gemini',
      'Google OAuth',
      'Gmail API',
      'PDF',
      'DOC',
      'DOCX',
    ],
    libraries: [
      'Ant Design',
      'TanStack Query',
      'Redux Toolkit',
      'Axios',
      'React Hook Form',
      'Zod',
      'Sonner',
      'TinyMCE',
      'docx',
      'html-to-docx',
      'html-to-text',
      'PDFKit',
      'pdf-parse',
      'Mammoth',
      'Word Extractor',
      'sanitize-html',
      'html2canvas',
      'jsPDF',
      'file-saver',
      '@google/genai',
      'Express Rate Limit',
      'Helmet',
      'CORS',
      'bcryptjs',
      'jsonwebtoken',
      'dotenv',
      'Nodemon',
    ],
    stack: {
      frontend: [
        'Next.js 16',
        'React 19',
        'TypeScript',
        'Tailwind CSS',
        'Ant Design',
        'TanStack Query',
        'Redux Toolkit',
        'Axios',
        'React Hook Form',
        'Zod',
        'Sonner',
        'TinyMCE',
      ],
      backend: [
        'Node.js',
        'Express 5',
        'Mongoose',
        '@google/genai',
        'Zod',
        'PDFKit',
        'Mammoth',
        'pdf-parse',
        'Word Extractor',
        'docx',
        'sanitize-html',
      ],
      database: ['MongoDB'],
      aiMl: [
        'Google Gemini 3.6 Flash',
        'Google Gemini 3.5 Flash Lite',
        'Schema-constrained structured JSON generation',
        'Evidence-grounded CV extraction',
        'Evidence-grounded job-description matching',
      ],
      infrastructure: [],
      tools: [
        'npm',
        'ESLint',
        'PostCSS',
        'Nodemon',
        'Node.js test runner',
      ],
    },
    features: [
      'CV Upload and Library',
      'CV Profile Extraction',
      'Master Career Profile',
      'Profile Change Review',
      'Job-Description CV Scan',
      'Tailored CV Generation',
      'DOCX and PDF Export',
      'Account Authentication',
      'Chat and Draft Editing',
    ],
    highlights: [],
    challenges: [
      'Supporting Multiple CV Document Formats',
      'Preventing Overlapping Extraction Work',
      'Maintaining Evidence-Based Gemini Results',
      'Merging Multiple CVs with Manual Profile Edits',
      'Securing Authentication Across API and Browser',
      'Separating Content Editing from Document Generation',
    ],
    outcomes: [
      'The repository implements a working account-based career-assistance workflow from document upload through profile extraction, profile review, job matching, HTML draft editing, and downloadable DOCX/PDF CV versions.',
    ],
    metrics: [],
    links: [],
    problemSolution: {
      problemStatement:
        'Candidates need to understand the strengths and gaps in their CV, relate their experience to specific job descriptions, and create tailored CV documents without losing factual accuracy.',
      proposedSolution:
        'CareerMate stores uploaded CV documents and extracted text in MongoDB, uses Gemini to produce structured profile and job-match data, merges extracted information into a master profile, and generates downloadable DOCX or PDF versions from the resulting factual profile data.',
      targetAudience:
        'Job seekers who want to manage CV documents, analyze role fit, and tailor CV content.',
      whyBuilt:
        'The project was implemented as an integrated career-assistance application that connects document ingestion, AI analysis, profile editing, job matching, and CV export.',
    },
    featureDetails: [
      {
        title: 'CV Upload and Library',
        description:
          'Users can upload PDF, DOC, or DOCX files up to 10 MB, assign a CV name, search their CV library, preview supported documents, download originals, and delete CV records.',
      },
      {
        title: 'CV Profile Extraction',
        description:
          'The server extracts normalized document text and uses Gemini to produce a structured career profile covering contact details, summary, skills, experience, education, certifications, projects, languages, awards, interests, and custom sections.',
      },
      {
        title: 'Master Career Profile',
        description:
          'Extracted information from multiple CVs is merged into one profile. Manual edits are tracked through scalar and list-item overrides so later rebuilds preserve intentional user changes.',
      },
      {
        title: 'Profile Change Review',
        description:
          'New extracted values are compared with the existing master profile and classified as new, conflicting, enriching, duplicate, or unchanged before the user reviews relevant changes.',
      },
      {
        title: 'Job-Description CV Scan',
        description:
          'A selected, fully extracted CV can be compared with a 20–8,000 character job description. Gemini returns strengths, gaps, missing skills, recommendations, ATS information, keyword analysis, and an editable tailored summary.',
      },
      {
        title: 'Tailored CV Generation',
        description:
          'Users can create up to three tailored CV versions per chat. Rewrites use extracted profile data and only add job keywords that are already demonstrated in the CV.',
      },
      {
        title: 'DOCX and PDF Export',
        description:
          'Generated CV content can be downloaded as DOCX or PDF. The server regenerates document buffers from stored profile and analysis data for each download.',
      },
      {
        title: 'Account Authentication',
        description:
          'The application supports email registration and verification, password login and reset, Google sign-in, short-lived access tokens, refresh-token rotation, and protected API routes.',
      },
      {
        title: 'Chat and Draft Editing',
        description:
          'Each job scan creates a conversation containing analysis results, an editable HTML draft, notes, and generated document versions.',
      },
    ],
    architecture: {
      overview:
        'CareerMate is implemented as two separately run applications. The Next.js client communicates with an Express REST API over bearer-authenticated HTTP requests. The API stores account, CV, profile, authentication, and conversation data in MongoDB, invokes Google Gemini for structured AI operations, and generates DOCX or PDF output server-side.',
      frontend:
        'The Next.js App Router client uses TypeScript and contains public landing, authentication, dashboard, CV library, profile, and chat-analysis interfaces. Axios supplies API access, TanStack Query provides query utilities, Redux Toolkit manages shared state, and React Hook Form is used where form handling is required.',
      backend:
        'The Express API validates JSON and raw document bodies, applies Helmet and CORS middleware, rate limits API routes, requires bearer authentication for protected resources, and organizes the implementation into routes, controllers, services, schemas, models, and middleware.',
      database:
        'MongoDB stores users, refresh sessions and action tokens, raw CV buffers, extracted text and profiles, profile change proposals and history, and chat analyses. Raw CV bytes are hidden by default in Mongoose queries and loaded only when needed.',
      integrations:
        'Google Gemini is used for CV profile extraction and job matching. Google OAuth provides social sign-in. Gmail API sends account verification and password-reset emails. The client uses browser session storage for refresh tokens and memory storage for access tokens.',
      decisions:
        'Document bytes are stored directly in MongoDB rather than routed through a separate file-storage service. CV extraction is initiated asynchronously in the Node process after upload. Gemini responses are constrained by JSON schemas and temperatures. Job scans reuse normalized extracted text rather than re-parsing the source document. Tailored rewrites remain based on extracted profile evidence, and generated documents are created at download time rather than stored as buffers.',
    },
    challengeDetails: [
      {
        title: 'Supporting Multiple CV Document Formats',
        problem:
          'PDF, legacy DOC, and DOCX files require different parsing strategies and may contain different text layouts or encodings.',
        solution:
          'The server validates MIME type and file signatures, selects a format-specific parser, normalizes extracted text, and records the extraction method and text length.',
        technicalExplanation:
          'PDF uses pdf-parse, DOC uses Word Extractor, and DOCX uses Mammoth. Unsupported or unusable text is represented explicitly in the CV extraction status.',
      },
      {
        title: 'Preventing Overlapping Extraction Work',
        problem:
          'CV extraction runs asynchronously and a processing record could remain active after an interruption.',
        solution:
          'The server atomically claims extraction work by changing the CV status to processing, records its start time, and treats processing claims older than 15 minutes as stale.',
        technicalExplanation:
          'An atomic claim prevents duplicate extraction attempts while stale processing records can be reclaimed by a later extraction request.',
      },
      {
        title: 'Maintaining Evidence-Based Gemini Results',
        problem:
          'Generative models can introduce unsupported skills, credentials, dates, achievements, or neutral placeholder values.',
        solution:
          'Prompts explicitly prohibit invented information, task inputs are bounded, JSON response schemas are supplied, values are normalized after parsing, and Gemini failures are surfaced rather than replaced with fabricated analysis.',
        technicalExplanation:
          'The primary Gemini 3.6 Flash model is paired with a Gemini 3.5 Flash Lite fallback for retryable failures. Gemini requests use retries, exponential backoff, timeout handling, and low temperatures.',
      },
      {
        title: 'Merging Multiple CVs with Manual Profile Edits',
        problem:
          'Extracted data from different CV versions can conflict or overwrite changes intentionally made by the user.',
        solution:
          'The profile rebuild process merges CVs oldest-to-newest, applies stable identities to list entries, and retains manual scalar overrides, item overrides, and removed-item records.',
        technicalExplanation:
          'Later CVs may add or update values, but manual overrides are applied after extracted merge data. The system also uses a MongoDB profile-rebuild lock to reduce concurrent rebuild conflicts.',
      },
      {
        title: 'Securing Authentication Across API and Browser',
        problem:
          'Access tokens must remain usable for requests while refresh credentials and verification actions require safe rotation and expiry.',
        solution:
          'The server issues 15-minute access JWTs and random 30-day refresh sessions whose hashes are stored in MongoDB. The browser keeps access tokens in memory and refresh tokens in tab session storage.',
        technicalExplanation:
          'Refresh rotates a session instead of reusing the old credential. Verification and reset action tokens are hashed and consumed atomically; password-reset responses avoid revealing account existence.',
      },
      {
        title: 'Separating Content Editing from Document Generation',
        problem:
          'Browser-edited HTML could drift from the factual profile or make DOCX/PDF downloads inconsistent.',
        solution:
          'The editable HTML is stored as a draft, while DOCX and PDF downloads rebuild a structured document from the stored extracted profile and analysis data.',
        technicalExplanation:
          'Downloaded documents are not generated directly from saved draft HTML. This keeps exports derived from the same profile facts and avoids persisting generated file buffers.',
      },
    ],
    projectOutcomes:
      'The repository implements a working account-based career-assistance workflow from document upload through profile extraction, profile review, job matching, HTML draft editing, and downloadable DOCX/PDF CV versions.',
    achievements: '',
    lessonsLearned: '',
    futureImprovements: [],
  },
  {
    name: 'MedBook Appointment Booking App',
    slug: 'medbook-appointment-booking-app',
    summary:
      'MedBook is a full-stack healthcare appointment platform for discovering approved doctors, managing role-based schedules and profiles, booking appointments, processing test-mode payments, and administering the appointment lifecycle.',
    description:
      'MedBook is a learning-oriented, end-to-end appointment booking application connecting patients with approved doctors for in-person clinic appointments. The project includes a Next.js public website and role-based dashboards, an Express REST API, MongoDB persistence, and integrations for authentication, email, image storage, Stripe test-mode payments, and scheduled booking operations. The implementation is substantially developed across the patient, doctor, administrator, appointment, payment, notification, review, and doctor-application domains, while some product workflows and deployment/documentation items remain in progress.',
    category: 'Healthcare and Appointment Management',
    status: 'in-progress',
    projectTypes: ['full-stack'],
    featured: false,
    publicationStatus: 'draft',
    gallery: [],
    technologies: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Ant Design',
      'Node.js',
      'Express',
      'MongoDB',
      'Mongoose',
      'JavaScript ES Modules',
      'Stripe',
      'Cloudinary',
      'Google OAuth',
      'Gmail API',
    ],
    libraries: [
      'Redux Toolkit',
      'TanStack React Query',
      'React Hook Form',
      'Zod',
      'Axios',
      'Ant Design Icons',
      'Motion',
      'Sonner',
      'bcryptjs',
      'jsonwebtoken',
      'cookie-parser',
      'CORS',
      'Helmet',
      'express-rate-limit',
      'PDFKit',
      'Stripe React',
      'Stripe.js',
      'dotenv',
      'Nodemon',
    ],
    stack: {
      frontend: [
        'Next.js',
        'React',
        'TypeScript',
        'Tailwind CSS',
        'Ant Design',
        'Redux Toolkit',
        'TanStack React Query',
        'React Hook Form',
        'Zod',
        'Axios',
        'Motion',
        'Sonner',
      ],
      backend: [
        'Node.js',
        'Express',
        'JavaScript ES Modules',
        'JWT',
        'bcryptjs',
        'Mongoose',
        'PDFKit',
        'Gmail API',
        'Cloudinary',
      ],
      database: ['MongoDB'],
      aiMl: [],
      infrastructure: ['Render'],
      tools: ['ESLint', 'Node.js test runner', 'Nodemon'],
    },
    features: [
      'Role-Based Authentication',
      'Doctor Application and Approval',
      'Doctor Discovery and Public Profiles',
      'Availability and Slot Booking',
      'Stripe Test-Mode Payments',
      'Appointment Lifecycle',
      'Notifications and Email',
      'Reviews and Administration',
    ],
    highlights: [],
    challenges: [
      'Preventing Concurrent Slot Reservations',
      'Reliable Stripe State Reconciliation',
      'Safe PKR-to-USD Checkout Pricing',
      'Role and Resource Authorization',
      'Documenting and Handling Remaining Product Gaps',
    ],
    outcomes: [],
    metrics: [],
    links: [],
    problemSolution: {
      problemStatement:
        'Patients need a controlled way to find approved doctors, understand availability, reserve appointments safely, complete payment, and manage changes. Doctors need tools to present professional credentials and control schedules, while administrators need approval, oversight, payment, moderation, and audit workflows.',
      proposedSolution:
        'MedBook separates public discovery, patient, doctor, and administrator experiences while enforcing permissions in the Express API. It combines role-based authentication, doctor application and approval, generated availability, temporary slot holds, Stripe test-mode checkout, appointment lifecycle management, notifications, reviews, and administrative controls.',
      targetAudience:
        'Patients, doctors, clinic administrators, and platform administrators.',
      whyBuilt:
        'The project was created as a learning project intended to demonstrate a complete, production-like healthcare appointment platform with secure booking, authorization, payments, notifications, and administrative workflows.',
    },
    featureDetails: [
      {
        title: 'Role-Based Authentication',
        description:
          'Supports public patient and doctor registration, controlled administrator setup, email/password login, email verification, password reset, Google OAuth sign-in, JWT cookies or bearer tokens, session invalidation, and role restrictions.',
        icon: 'security',
      },
      {
        title: 'Doctor Application and Approval',
        description:
          'Doctors can submit detailed applications with professional information and supporting assets. Administrators can review applications and approve, reject, suspend, or reactivate doctor profiles.',
        icon: 'verified',
      },
      {
        title: 'Doctor Discovery and Public Profiles',
        description:
          'Guests can browse approved doctors and open public professional profiles. The interface uses server-backed doctor data and distinguishes loading, error, empty, missing-record, and successful states.',
        icon: 'search',
      },
      {
        title: 'Availability and Slot Booking',
        description:
          'Doctors can configure weekly availability windows, breaks, appointment duration, clinic time zone, and consultation fees. The server generates slots and uses ten-minute temporary holds to reduce overlapping reservations.',
        icon: 'calendar',
      },
      {
        title: 'Stripe Test-Mode Payments',
        description:
          'The backend initializes PaymentIntents, verifies signed webhooks, reconciles delayed or duplicate events, supports retries and refunds, converts PKR consultation fees to USD through a fixed-point FX workflow, and issues internal invoice records.',
        icon: 'payments',
      },
      {
        title: 'Appointment Lifecycle',
        description:
          'The system tracks pending, pending-payment, confirmed, completed, cancelled, expired, and no-show states. Doctor and administrator actions support status changes, cancellations, and refund requests.',
        icon: 'event',
      },
      {
        title: 'Notifications and Email',
        description:
          'Persistent notification records and email delivery support appointment reminders and other workflow notifications. The Gmail API is used for mail delivery with OAuth credentials and refresh tokens.',
        icon: 'notifications',
      },
      {
        title: 'Reviews and Administration',
        description:
          'Patients can submit eligible reviews for completed appointments. Administrators can manage users, doctor profiles, appointments, payment and refund activity, policies, reviews, and audit records.',
        icon: 'admin-panel',
      },
    ],
    architecture: {
      overview:
        'A Next.js App Router frontend communicates with a separate Express REST API using Axios and server endpoints. The API validates requests, enforces role permissions, owns business rules, and writes MongoDB models through Mongoose. Scheduled jobs clean expired slot holds and queue appointment reminders, while Stripe webhooks and a Mongo-backed worker reconcile payment state. External integrations include Google OAuth, Gmail, Cloudinary, Stripe, and an external PKR exchange-rate feed.',
      frontend:
        'Next.js 16 App Router with React 19 and TypeScript provides public pages and role-specific dashboards. Feature folders separate authentication, doctor discovery, applications, availability, appointments, payments, notifications, reviews, profile, and administration concerns.',
      backend:
        'Node.js and Express 5 expose REST routes and middleware for authentication, role authorization, Zod validation, security headers, CORS, rate limiting, appointment logic, payment handling, notifications, and error formatting.',
      database:
        'MongoDB is accessed through Mongoose. Models cover users, patients, doctor profiles and applications, availability, slot holds, appointments, payments, refunds, invoices, notifications, reviews, policies, audit records, Stripe events, specialties, languages, and registration authorities.',
      integrations:
        'Stripe test mode processes Payments and refunds, the Gmail API sends verification and reminder email, Cloudinary stores confidential or profile assets, Google OAuth provides social sign-in, and open.er-api.com supplies a PKR-based FX quote. Socket.IO and Google Maps appear in architecture requirements but are not verified as implemented dependencies or source components.',
      decisions:
        'The server is the authority for prices, slot reservations, payment confirmation, and authorization. Appointment and payment states are separated, signed Stripe webhooks determine final payment state, MongoDB transactions create booking records and holds, and temporary holds expire independently of browser activity. JWT sessions can be invalidated by incrementing a session version.',
    },
    challengeDetails: [
      {
        title: 'Preventing Concurrent Slot Reservations',
        problem:
          'Two patients could attempt to book the same doctor slot at the same time or overlapping service intervals.',
        solution:
          'The backend validates eligibility, creates appointments and payments inside MongoDB transactions, adds a ten-minute SlotHold, and uses unique reservation claims keyed by doctor, date, and start time.',
        technicalExplanation:
          'Server expiration timestamps are authoritative; TTL deletion is only cleanup. Hold cleanup transactions mark pending-payment appointments expired and remove expired holds.',
      },
      {
        title: 'Reliable Stripe State Reconciliation',
        problem:
          'Browser-side payment completion or provider events can arrive late, out of order, or more than once.',
        solution:
          'A signed raw-body webhook route stores unique Stripe event IDs, a leased worker processes events with bounded retries, and periodic reconciliation compares stored state with Stripe.',
        technicalExplanation:
          'The backend verifies PaymentIntent amounts, currency, customer, ownership, booking, and slot before confirming an appointment. Browser confirmation is not treated as authoritative.',
      },
      {
        title: 'Safe PKR-to-USD Checkout Pricing',
        problem:
          'Consultation fees are configured in PKR while Stripe charges USD, creating stale-rate, rounding, and provider-failure risks.',
        solution:
          'The backend snapshots the fee and FX quote, validates quote age and source, uses fixed-point integer arithmetic with half-up cent rounding, and fails closed when the quote cannot be trusted.',
        technicalExplanation:
          'No client-supplied price or currency is accepted. Quote metadata is stored with appointments and payments.',
      },
      {
        title: 'Role and Resource Authorization',
        problem:
          'Users must not gain access to records or actions outside their role or ownership.',
        solution:
          'Protected Express routes require a valid JWT or cookie, role middleware restricts actions, ownership is checked for patient and doctor resources, and configured administrator email identity is enforced.',
        technicalExplanation:
          'Authorization is implemented server-side rather than relying on hidden frontend routes or interface controls.',
      },
      {
        title: 'Documenting and Handling Remaining Product Gaps',
        problem:
          'The implementation contains both substantial working features and placeholder or incomplete routes.',
        solution:
          'The UI audit and implementation report distinguish working surfaces from placeholders and avoid presenting placeholder metrics or unimplemented booking functionality as live data.',
        technicalExplanation:
          'Several dashboard routes remain incomplete, and some planned integrations or workflows are documented as future work rather than silently presented as implemented.',
      },
    ],
    projectOutcomes: '',
    achievements: '',
    lessonsLearned: '',
    futureImprovements: [
      {
        title: 'Complete Remaining Role Dashboard Workflows',
        description:
          'Finish appointment, availability, notification, review, user, settings, payment, and analytics surfaces that remain placeholders or are less complete in the UI.',
        priority: 'high',
      },
      {
        title: 'Implement Dedicated Real-Time Delivery',
        description:
          'Add and deploy the planned authenticated Socket.IO service or client integration for live notifications and appointment updates.',
        priority: 'medium',
      },
      {
        title: 'Complete Booking Horizon and Date Exception Controls',
        description:
          'Add date-specific exceptions, holidays, booking notice periods, booking horizon limits, and doctor timezone editing.',
        priority: 'medium',
      },
      {
        title: 'Complete Live Deployment Hardening',
        description:
          'Configure a complete production deployment, provider restrictions and webhook endpoints, monitoring, rollback documentation, smoke tests, and the final environment checklist.',
        priority: 'high',
      },
      {
        title: 'Enable Live Stripe Processing Only After Compliance Review',
        description:
          'Move beyond test mode only after confirming merchant-country eligibility, presentment support, account capabilities, FX and legal requirements.',
        priority: 'medium',
      },
      {
        title: 'Improve Browser Accessibility and Responsive Validation',
        description:
          'Run build, lint, keyboard, contrast, console, mobile, desktop, and screenshot verification once a Node runtime is available.',
        priority: 'medium',
      },
    ],
  },
];

async function seed() {
  const targetSlug = process.argv[2];
  const projectsToSeed = targetSlug
    ? projects.filter((project) => project.slug === targetSlug)
    : projects;

  if (targetSlug && projectsToSeed.length === 0) {
    throw new Error(`No seed project found with slug "${targetSlug}"`);
  }

  const mongoUri =
    process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/portfolio';

  await mongoose.connect(mongoUri);

  const Project = mongoose.model(
    'SeedProject',
    ProjectSchema,
    'projects',
  );

  if (!targetSlug) {
    await Project.updateMany({ slug: null }, { $unset: { slug: '' } });
  }

  for (const project of projectsToSeed) {
    await Project.updateOne(
      { name: project.name },
      { $set: project },
      { upsert: true },
    );
  }

  await mongoose.disconnect();
  console.log(`Seeded ${projectsToSeed.length} portfolio projects`);
}

seed().catch((error: unknown) => {
  console.error('Database seed failed', error);
  process.exitCode = 1;
});
