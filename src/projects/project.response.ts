export interface ProjectResponse {
  id: string;
  name: string;
  slug: string;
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
    infrastructure: string[];
    tools: string[];
  };
  libraries: string[];
  features: string[];
  highlights: string[];
  challenges: string[];
  outcomes: string[];
  metrics: Array<{ label: string; value: string }>;
  githubUrl?: string;
  githubUrls: string[];
  repositoryUrl?: string;
  liveUrl?: string;
  caseStudyUrl?: string;
  featured: boolean;
  published: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}
