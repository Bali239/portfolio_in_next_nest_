import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project, ProjectDocument } from './project.schema.js';
import { ProjectResponse } from './project.response.js';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name)
    private readonly projectModel: Model<ProjectDocument>,
  ) {}

  async findAll(featuredOnly = false): Promise<ProjectResponse[]> {
    const filter = { published: true, ...(featuredOnly ? { featured: true } : {}) };
    const projects = await this.projectModel
      .find(filter)
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .exec();

    return projects.map((project) => this.toResponse(project));
  }

  async findBySlug(slug: string): Promise<ProjectResponse> {
    const project = await this.projectModel
      .findOne({ slug, published: true })
      .exec();

    if (!project) {
      throw new NotFoundException(`Published project "${slug}" was not found`);
    }

    return this.toResponse(project);
  }

  private toResponse(project: ProjectDocument): ProjectResponse {
    return {
      id: project._id.toString(),
      name: project.name,
      slug: project.slug,
      summary: project.summary,
      description: project.description ?? '',
      category: project.category,
      role: project.role,
      client: project.client,
      year: project.year,
      duration: project.duration,
      status: project.status ?? 'completed',
      coverImage: project.coverImage,
      gallery: project.gallery ?? [],
      technologies: project.technologies ?? [],
      stack: project.stack ?? {
        frontend: [],
        backend: [],
        database: [],
        infrastructure: [],
        tools: [],
      },
      libraries: project.libraries ?? [],
      features: project.features ?? [],
      highlights: project.highlights ?? [],
      challenges: project.challenges ?? [],
      outcomes: project.outcomes ?? [],
      metrics: project.metrics ?? [],
      githubUrl: project.githubUrl ?? project.repositoryUrl,
      repositoryUrl: project.repositoryUrl,
      liveUrl: project.liveUrl,
      caseStudyUrl: project.caseStudyUrl,
      featured: project.featured,
      published: project.published,
      order: project.order ?? 0,
      createdAt: project.createdAt?.toISOString(),
      updatedAt: project.updatedAt?.toISOString(),
    };
  }
}
