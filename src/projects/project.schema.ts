import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import { PROJECT_TYPES } from './project.types.js';

@Schema({ _id: false })
export class ProjectImage {
  @Prop({ required: true, trim: true })
  url: string;

  @Prop({ required: true, trim: true, maxlength: 160 })
  alt: string;

  @Prop({ trim: true, maxlength: 240 })
  caption?: string;

  @Prop({ min: 0, default: 0 })
  order?: number;
}

@Schema({ _id: false })
export class ProjectStack {
  @Prop({ type: [String], default: [] })
  frontend: string[];

  @Prop({ type: [String], default: [] })
  backend: string[];

  @Prop({ type: [String], default: [] })
  database: string[];

  @Prop({ type: [String], default: [] })
  aiMl: string[];

  @Prop({ type: [String], default: [] })
  infrastructure: string[];

  @Prop({ type: [String], default: [] })
  tools: string[];
}

@Schema({ _id: false })
export class ProjectMetric {
  @Prop({ required: true, trim: true, maxlength: 80 })
  label: string;

  @Prop({ required: true, trim: true, maxlength: 80 })
  value: string;

  @Prop({ trim: true, maxlength: 240 })
  description?: string;
}

@Schema({ _id: false })
export class ProjectLink {
  @Prop({ required: true, trim: true, maxlength: 100 })
  label: string;

  @Prop({ required: true, trim: true, match: /^https?:\/\//i })
  url: string;

  @Prop({ required: true, trim: true, maxlength: 60 })
  type: string;
}

@Schema({ _id: false })
export class ProjectFeature {
  @Prop({ required: true, trim: true, maxlength: 120 })
  title: string;

  @Prop({ required: true, trim: true, maxlength: 500 })
  description: string;

  @Prop({ trim: true, maxlength: 80 })
  icon?: string;
}

@Schema({ _id: false })
export class ProjectChallenge {
  @Prop({ required: true, trim: true, maxlength: 160 })
  title: string;

  @Prop({ required: true, trim: true, maxlength: 1000 })
  problem: string;

  @Prop({ required: true, trim: true, maxlength: 1000 })
  solution: string;

  @Prop({ trim: true, maxlength: 2000 })
  technicalExplanation?: string;
}

@Schema({ _id: false })
export class ProjectImprovement {
  @Prop({ required: true, trim: true, maxlength: 160 })
  title: string;

  @Prop({ required: true, trim: true, maxlength: 1000 })
  description: string;

  @Prop({ trim: true, enum: ['low', 'medium', 'high'] })
  priority?: string;
}

@Schema({ _id: false })
export class ProjectArchitecture {
  @Prop({ trim: true, maxlength: 5000, default: '' }) overview: string;
  @Prop({ trim: true, match: /^https?:\/\//i }) diagramUrl?: string;
  @Prop({ trim: true, maxlength: 160 }) diagramAlt?: string;
  @Prop({ trim: true, maxlength: 3000, default: '' }) frontend: string;
  @Prop({ trim: true, maxlength: 3000, default: '' }) backend: string;
  @Prop({ trim: true, maxlength: 3000, default: '' }) database: string;
  @Prop({ trim: true, maxlength: 3000, default: '' }) integrations: string;
  @Prop({ trim: true, maxlength: 3000, default: '' }) decisions: string;
}

@Schema({ timestamps: true, collection: 'projects' })
export class Project {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true, lowercase: true, unique: true, sparse: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ })
  slug?: string;

  @Prop({ required: true, trim: true, maxlength: 500 })
  summary: string;

  @Prop({ trim: true, maxlength: 5000, default: '' })
  description: string;

  @Prop({ trim: true, maxlength: 80 })
  category?: string;

  @Prop({ trim: true, maxlength: 120 })
  role?: string;

  @Prop({ trim: true, maxlength: 120 })
  client?: string;

  @Prop({ min: 1900, max: 2200 })
  year?: number;

  @Prop({ trim: true, maxlength: 80 })
  duration?: string;

  @Prop({ trim: true, match: /^\d{4}-\d{2}-\d{2}$/ })
  startedAt?: string;

  @Prop({ trim: true, match: /^\d{4}-\d{2}-\d{2}$/ })
  completedAt?: string;

  @Prop({ trim: true, maxlength: 80, default: 'completed' })
  status: string;

  @Prop({ type: [String], enum: PROJECT_TYPES, default: [] })
  projectTypes: string[];

  @Prop({ default: false })
  featured: boolean;

  @Prop({ trim: true, enum: ['draft', 'published'], default: 'published' })
  publicationStatus: string;

  @Prop({ type: ProjectImage })
  coverImage?: ProjectImage;

  @Prop({ type: [ProjectImage], default: [] })
  gallery: ProjectImage[];

  @Prop({ type: [String], default: [] })
  technologies: string[];

  @Prop({ type: ProjectStack, default: () => ({}) })
  stack: ProjectStack;

  @Prop({ type: [String], default: [] })
  libraries: string[];

  @Prop({ type: [String], default: [] })
  features: string[];

  @Prop({ type: [String], default: [] })
  highlights: string[];

  @Prop({ type: [String], default: [] })
  challenges: string[];

  @Prop({ type: [String], default: [] })
  outcomes: string[];

  @Prop({ type: [ProjectMetric], default: [] })
  metrics: ProjectMetric[];

  @Prop({ type: [ProjectLink], default: [] })
  links: ProjectLink[];

  @Prop({ type: ProjectArchitecture, default: () => ({}) })
  architecture: ProjectArchitecture;

  @Prop({ type: Object, default: () => ({}) })
  problemSolution: { problemStatement?: string; proposedSolution?: string; targetAudience?: string; whyBuilt?: string };

  @Prop({ trim: true, maxlength: 5000, default: '' })
  projectOutcomes: string;

  @Prop({ trim: true, maxlength: 5000, default: '' })
  achievements: string;

  @Prop({ trim: true, maxlength: 5000, default: '' })
  lessonsLearned: string;

  @Prop({ type: [ProjectFeature], default: [] })
  featureDetails: ProjectFeature[];

  @Prop({ type: [ProjectChallenge], default: [] })
  challengeDetails: ProjectChallenge[];

  @Prop({ type: [ProjectImprovement], default: [] })
  futureImprovements: ProjectImprovement[];

  @Prop({ trim: true, match: /^https?:\/\//i })
  githubUrl?: string;

  @Prop({ type: [String], default: [] })
  githubUrls: string[];

  @Prop({ trim: true, match: /^https?:\/\//i })
  repositoryUrl?: string;

  @Prop({ trim: true, match: /^https?:\/\//i })
  liveUrl?: string;

  @Prop({ trim: true, match: /^https?:\/\//i })
  caseStudyUrl?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export type ProjectDocument = HydratedDocument<Project>;
export const ProjectSchema = SchemaFactory.createForClass(Project);
