import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

@Schema({ _id: false })
export class ProjectImage {
  @Prop({ required: true, trim: true })
  url: string;

  @Prop({ required: true, trim: true, maxlength: 160 })
  alt: string;

  @Prop({ trim: true, maxlength: 240 })
  caption?: string;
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
}

@Schema({ timestamps: true, collection: 'projects' })
export class Project {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true, lowercase: true, unique: true, index: true })
  slug: string;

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

  @Prop({ default: 0, index: true })
  order: number;

  @Prop({ default: false, index: true })
  featured: boolean;

  @Prop({ default: true, index: true })
  published: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export type ProjectDocument = HydratedDocument<Project>;
export const ProjectSchema = SchemaFactory.createForClass(Project);
