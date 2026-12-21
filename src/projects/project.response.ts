export interface ProjectResponse {
  id: string;
  name: string;
  slug?: string;
  summary: string;
  description: string;
  category?: string;
  role?: string;
  client?: string;
  year?: number;
  duration?: string;
  startedAt?: string;
  completedAt?: string;
  status: string;
  projectTypes: string[];
  featured: boolean;
  publicationStatus: string;
  coverImage?: {
    url: string;
    alt: string;
    caption?: string;
  };
  gallery: Array<{
    url: string;
    alt: string;
    caption?: string;
  }>;
  technologies: string[];
  stack: {
    frontend: string[];
    backend: string[];
    database: string[];
    aiMl: string[];
    infrastructure: string[];
    tools: string[];
  };
  libraries: string[];
  features: string[];
  highlights: string[];
  challenges: string[];
  outcomes: string[];
  metrics: Array<{ label: string; value: string; description?: string }>;
  links: Array<{ label: string; url: string; type: string }>;
  architecture: { overview: string; diagramUrl?: string; diagramAlt?: string; frontend: string; backend: string; database: string; integrations: string; decisions: string };
  problemSolution: { problemStatement?: string; proposedSolution?: string; targetAudience?: string; whyBuilt?: string };
  projectOutcomes: string;
  achievements: string;
  lessonsLearned: string;
  featureDetails: Array<{ title: string; description: string; icon?: string }>;
  challengeDetails: Array<{ title: string; problem: string; solution: string; technicalExplanation?: string }>;
  futureImprovements: Array<{ title: string; description: string; priority?: string }>;
  githubUrl?: string;
  githubUrls: string[];
  repositoryUrl?: string;
  liveUrl?: string;
  caseStudyUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}
