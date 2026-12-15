export interface ProjectResponse {
  id: string;
  name: string;
  slug: string;
  summary: string;
  description: string;
  technologies: string[];
  repositoryUrl?: string;
  liveUrl?: string;
  featured: boolean;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
}
