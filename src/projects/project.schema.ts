import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true, collection: 'projects' })
export class Project {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true, lowercase: true, unique: true, index: true })
  slug: string;

  @Prop({ required: true, trim: true, maxlength: 500 })
  summary: string;

  @Prop({ trim: true, default: '' })
  description: string;

  @Prop({ type: [String], default: [] })
  technologies: string[];

  @Prop({ trim: true })
  repositoryUrl?: string;

  @Prop({ trim: true })
  liveUrl?: string;

  @Prop({ default: false, index: true })
  featured: boolean;

  @Prop({ default: true, index: true })
  published: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export type ProjectDocument = HydratedDocument<Project>;
export const ProjectSchema = SchemaFactory.createForClass(Project);
