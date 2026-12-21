import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { Project, ProjectDocument } from './project.schema.js';
import { ProjectResponse } from './project.response.js';
import { type ProjectInput } from './project.schemas.js';
import { isValidObjectId } from 'mongoose';
import { ContentService } from '../content/content.service.js';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name)
    private readonly projectModel: Model<ProjectDocument>,
    private readonly content: ContentService,
  ) {}

  async findAll(): Promise<ProjectResponse[]> {
    const projects = await this.projectModel.find({ $or: [{ publicationStatus: 'published' }, { publicationStatus: { $exists: false } }] }).sort({ featured: -1, createdAt: -1, _id: -1 }).exec();

    return projects.map((project) => this.toResponse(project));
  }

  async findAllForAdmin(): Promise<ProjectResponse[]> {
    const projects = await this.projectModel.find().sort({ createdAt: -1, _id: -1 }).exec();
    return projects.map((project) => this.toResponse(project));
  }

  async create(input: ProjectInput): Promise<ProjectResponse> {
    const project = await this.projectModel.create({ ...input, slug: await this.uniqueSlug(input.slug || input.name) });
    await this.syncSkills(project, input);
    return this.toResponse(project);
  }

  async update(id: string, input: ProjectInput): Promise<ProjectResponse> {
    if (!isValidObjectId(id)) throw new NotFoundException('Project was not found');
    const project = await this.projectModel.findByIdAndUpdate(
      id,
      {
        $set: { ...input, slug: await this.uniqueSlug(input.slug || input.name, id) },
        $unset: { projectType: '' },
      },
      { new: true, runValidators: true },
    ).exec();
    if (!project) throw new NotFoundException('Project was not found');
    await this.syncSkills(project, input);
    return this.toResponse(project);
  }

  async delete(id: string): Promise<{ deleted: true }> {
    if (!isValidObjectId(id)) throw new NotFoundException('Project was not found');
    const result = await this.projectModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Project was not found');
    await this.content.removeProjectSkills(id);
    return { deleted: true };
  }

  async findById(id: string): Promise<ProjectResponse> {
    if (!isValidObjectId(id)) throw new NotFoundException('Project was not found');
    const project = await this.projectModel.findOne({ _id: id, $or: [{ publicationStatus: 'published' }, { publicationStatus: { $exists: false } }] }).exec();
    if (!project) throw new NotFoundException('Project was not found');

    return this.toResponse(project);
  }

  async findPublicByIdOrSlug(value: string): Promise<ProjectResponse> {
    const project = await this.projectModel.findOne({
      $and: [
        { $or: [{ publicationStatus: 'published' }, { publicationStatus: { $exists: false } }] },
        isValidObjectId(value) ? { _id: value } : { slug: value.toLowerCase() },
      ],
    }).exec();
    if (!project) throw new NotFoundException('Project was not found');
    return this.toResponse(project);
  }

  private toResponse(project: ProjectDocument): ProjectResponse {
    const legacyType: unknown = project.get('projectType');
    const storedProjectTypes = project.projectTypes?.length
      ? project.projectTypes
      : typeof legacyType === 'string' &&
          !['frontend', 'backend'].includes(legacyType)
        ? [legacyType]
        : [];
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
      startedAt: project.startedAt,
      completedAt: project.completedAt,
      status: project.status ?? 'completed',
      projectTypes: [
        ...new Set(
          storedProjectTypes.flatMap((type) =>
            type === 'ai-ml' ? ['ai', 'ml'] : [type],
          ),
        ),
      ],
      featured: project.featured ?? false,
      publicationStatus: project.publicationStatus ?? 'published',
      coverImage: project.coverImage,
      gallery: project.gallery ?? [],
      technologies: project.technologies ?? [],
      stack: project.stack ?? {
        frontend: [],
        backend: [],
        database: [],
        aiMl: [],
        infrastructure: [],
        tools: [],
      },
      libraries: project.libraries ?? [],
      features: project.features ?? [],
      highlights: project.highlights ?? [],
      challenges: project.challenges ?? [],
      outcomes: project.outcomes ?? [],
      metrics: project.metrics ?? [],
      links: project.links ?? [],
      architecture: project.architecture ?? { overview: '', frontend: '', backend: '', database: '', integrations: '', decisions: '' },
      problemSolution: project.problemSolution ?? {},
      projectOutcomes: project.projectOutcomes ?? '',
      achievements: project.achievements ?? '',
      lessonsLearned: project.lessonsLearned ?? '',
      featureDetails: project.featureDetails ?? [],
      challengeDetails: project.challengeDetails ?? [],
      futureImprovements: project.futureImprovements ?? [],
      githubUrl: project.githubUrl ?? project.repositoryUrl,
      githubUrls: project.githubUrls ?? (project.githubUrl ? [project.githubUrl] : []),
      repositoryUrl: project.repositoryUrl,
      liveUrl: project.liveUrl,
      caseStudyUrl: project.caseStudyUrl,
      createdAt: project.createdAt?.toISOString(),
      updatedAt: project.updatedAt?.toISOString(),
    };
  }

  private async uniqueSlug(value: string, currentId?: string) {
    const base = value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'project';
    let slug = base;
    let suffix = 2;
    while (await this.projectModel.exists({ slug, ...(currentId ? { _id: { $ne: currentId } } : {}) })) slug = `${base}-${suffix++}`;
    return slug;
  }

  private syncSkills(project: ProjectDocument, input: ProjectInput) {
    return this.content.syncProjectSkills(project._id.toString(), project.name, {
      technologies: input.technologies,
      libraries: input.libraries,
      tools: input.stack.tools,
    });
  }
}
