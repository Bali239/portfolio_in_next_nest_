import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import { isValidObjectId, Types } from 'mongoose';
import { z } from 'zod';
import { ActivityService } from '../activity/activity.service.js';
import { skillInputSchema, type SkillInput } from './skill.schemas.js';

export const CONTENT_TYPES = ['skills', 'experience', 'education', 'certificates', 'achievements', 'services', 'testimonials', 'social-links', 'profile', 'contact', 'settings'] as const;
export type ContentType = typeof CONTENT_TYPES[number];
const contentSchema = z.object({}).catchall(z.unknown());
const contentStatusFields: Partial<Record<ContentType, 'published' | 'visible' | 'enabled' | 'isPublished'>> = {
  skills: 'isPublished',
  experience: 'published',
  education: 'published',
  certificates: 'published',
  achievements: 'published',
  services: 'visible',
  testimonials: 'visible',
  'social-links': 'enabled',
  contact: 'visible',
};
const contentSortFields: Partial<Record<ContentType, string[]>> = {
  skills: ['name', 'category', 'displayOrder', 'createdAt'],
  experience: ['company', 'position', 'startDate', 'order', 'createdAt'],
  education: ['institution', 'degree', 'startDate', 'order', 'createdAt'],
  certificates: ['title', 'issuingOrganization', 'issueDate', 'order', 'createdAt'],
  achievements: ['title', 'date', 'organization', 'order', 'createdAt'],
  services: ['title', 'order', 'createdAt'],
  testimonials: ['clientName', 'company', 'rating', 'createdAt'],
  'social-links': ['platform', 'label', 'order', 'createdAt'],
  profile: ['fullName', 'professionalTitle', 'createdAt'],
  contact: ['headline', 'createdAt'],
  settings: ['websiteTitle', 'createdAt'],
};
const contentSearchFields: Partial<Record<ContentType, string[]>> = {
  skills: ['name', 'category', 'description'],
  experience: ['company', 'position', 'employmentType', 'location', 'description'],
  education: ['institution', 'degree', 'fieldOfStudy', 'description'],
  certificates: ['title', 'issuingOrganization', 'credentialId', 'description'],
  achievements: ['title', 'organization', 'description'],
  services: ['title', 'description'],
  testimonials: ['clientName', 'designation', 'company', 'content'],
  'social-links': ['platform', 'label'],
  profile: ['fullName', 'professionalTitle', 'shortIntroduction', 'biography'],
  contact: ['headline', 'intro', 'email'],
  settings: ['websiteTitle', 'websiteDescription', 'seoTitle', 'seoDescription'],
};

@Injectable()
export class ContentService {
  constructor(@InjectConnection() private readonly connection: Connection, private readonly activity: ActivityService) {}

  private collection(type: string) { if (!CONTENT_TYPES.includes(type as ContentType)) throw new BadRequestException('Unsupported content type'); return this.connection.collection(type); }

  private contentData(input: unknown) {
    const data = contentSchema.parse(input) as Record<string, unknown>;
    delete data._id;
    delete data.id;
    delete data.createdAt;
    delete data.updatedAt;
    return data;
  }

  private skillCollection() { return this.collection('skills'); }

  private slugBase(value: string) {
    return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'skill';
  }

  private async uniqueSkillSlug(value: string, currentId?: string) {
    const collection = this.skillCollection();
    const base = this.slugBase(value);
    let slug = base;
    let suffix = 2;
    while (await collection.findOne({ slug, ...(currentId ? { _id: { $ne: new Types.ObjectId(currentId) } } : {}) })) slug = `${base}-${suffix++}`;
    return slug;
  }

  private async prepareSkillData(input: unknown, currentId?: string) {
    const parsed = skillInputSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException(parsed.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })));
    const value: SkillInput = parsed.data;
    const collection = this.skillCollection();
    const current = currentId ? await collection.findOne({ _id: new Types.ObjectId(currentId) }) : null;
    if (currentId && !current) throw new NotFoundException('Content was not found');

    const nameKey = value.name.toLowerCase();
    const duplicate = await collection.findOne({ nameKey, ...(currentId ? { _id: { $ne: new Types.ObjectId(currentId) } } : {}) });
    if (duplicate) throw new ConflictException('A skill with this name already exists.');
    if (value.projects.length) {
      const projectIds = value.projects.map((id) => new Types.ObjectId(id));
      const projects = await this.connection.collection('projects').find({ _id: { $in: projectIds } }, { projection: { _id: 1 } }).toArray();
      if (projects.length !== projectIds.length) throw new BadRequestException('One or more selected projects could not be found.');
    }

    const sourceProjectIds = Array.isArray(current?.sourceProjectIds) ? current.sourceProjectIds.map((id: unknown) => String(id)) : [];
    const selectedProjects = new Set(value.projects);
    const excludedProjectIds = new Set(Array.isArray(current?.excludedProjectIds) ? current.excludedProjectIds.map((id: unknown) => String(id)) : []);
    for (const projectId of sourceProjectIds) {
      if (selectedProjects.has(projectId)) excludedProjectIds.delete(projectId);
      else excludedProjectIds.add(projectId);
    }
    const projects = value.projects.filter((id) => !sourceProjectIds.includes(id));
    const slug = await this.uniqueSkillSlug(value.slug ?? String(current?.slug ?? value.name), currentId);

    return {
      ...value,
      slug,
      nameKey,
      projects,
      sourceProjectIds,
      excludedProjectIds: [...excludedProjectIds],
      legacyProficiency: current?.legacyProficiency,
    };
  }

  private async addSkillProjectSummaries(items: Record<string, any>[], publicOnly: boolean) {
    const projectIds = [...new Set(items.flatMap((item) => [
      ...(Array.isArray(item.projects) ? item.projects : []),
      ...(Array.isArray(item.sourceProjectIds) ? item.sourceProjectIds : []),
    ]).map((id) => String(id)).filter((id) => isValidObjectId(id)))];
    const projects = projectIds.length ? await this.connection.collection('projects').find({
      _id: { $in: projectIds.map((id) => new Types.ObjectId(id)) },
      ...(publicOnly ? { $or: [{ publicationStatus: 'published' }, { publicationStatus: { $exists: false } }] } : {}),
    }, { projection: { _id: 1, name: 1, slug: 1 } }).toArray() : [];
    const summaries = new Map(projects.map((project) => [project._id.toString(), { id: project._id.toString(), name: project.name, slug: project.slug }]));

    return items.map((item) => {
      const excluded = new Set((Array.isArray(item.excludedProjectIds) ? item.excludedProjectIds : []).map((id: unknown) => String(id)));
      const relatedIds = [...new Set([
        ...(Array.isArray(item.projects) ? item.projects : []),
        ...(Array.isArray(item.sourceProjectIds) ? item.sourceProjectIds : []),
      ].map((id) => String(id)))].filter((id) => !excluded.has(id));
      const relatedProjects = relatedIds.flatMap((id) => summaries.has(id) ? [summaries.get(id)] : []);
      const result: Record<string, unknown> = { ...item, id: item._id.toString(), _id: undefined };
      if (publicOnly) {
        result.projects = relatedProjects;
        delete result.sourceProjectIds;
        delete result.excludedProjectIds;
        delete result.nameKey;
        delete result.legacyProficiency;
        delete result.source;
        delete result.sourceProjectId;
        delete result.sourceProjectName;
      } else {
        result.relatedProjects = relatedProjects;
      }
      return result;
    });
  }

  async syncProjectSkills(projectId: string, projectName: string, groups: { technologies: string[]; libraries: string[]; tools: string[] }) {
    const collection = this.collection('skills');
    const entries = [
      ...groups.technologies.map((name) => ({ name, category: 'Technology' })),
      ...groups.libraries.map((name) => ({ name, category: 'Library' })),
      ...groups.tools.map((name) => ({ name, category: 'Tool' })),
    ].map((entry) => ({ ...entry, name: entry.name.trim(), nameKey: entry.name.trim().toLowerCase() })).filter((entry) => entry.name);
    const unique = [...new Map(entries.map((entry) => [entry.nameKey, entry])).values()];
    const desiredKeys = unique.map((entry) => entry.nameKey);
    const now = new Date();
    const staleSkills = await collection.find({ sourceProjectIds: projectId, nameKey: { $nin: desiredKeys } }).toArray();
    await Promise.all(staleSkills.map((skill) => {
      const sourceProjectIds = (Array.isArray(skill.sourceProjectIds) ? skill.sourceProjectIds : []).map(String).filter((id) => id !== projectId);
      const excludedProjectIds = (Array.isArray(skill.excludedProjectIds) ? skill.excludedProjectIds : []).map(String).filter((id) => id !== projectId);
      return collection.updateOne({ _id: skill._id }, { $set: { sourceProjectIds, excludedProjectIds, updatedAt: now } });
    }));
    await Promise.all(unique.map(async (entry) => {
      let skill = await collection.findOne({ nameKey: entry.nameKey });
      if (!skill) {
        const slug = await this.uniqueSkillSlug(entry.name);
        const result = await collection.insertOne({
          ...entry,
          slug,
          concepts: [],
          projects: [],
          sourceProjectIds: [projectId],
          excludedProjectIds: [],
          featured: false,
          displayOrder: 0,
          isPublished: false,
          createdAt: now,
          updatedAt: now,
        });
        skill = await collection.findOne({ _id: result.insertedId });
      }
      if (skill) await collection.updateOne({ _id: skill._id, excludedProjectIds: { $ne: projectId } }, { $addToSet: { sourceProjectIds: projectId }, $set: { updatedAt: now } });
    }));
  }

  async removeProjectSkills(projectId: string) {
    const collection = this.collection('skills');
    const linkedSkills = await collection.find({ sourceProjectIds: projectId }).toArray();
    const updatedAt = new Date();
    await Promise.all(linkedSkills.map((skill) => {
      const sourceProjectIds = (Array.isArray(skill.sourceProjectIds) ? skill.sourceProjectIds : []).map(String).filter((id) => id !== projectId);
      const excludedProjectIds = (Array.isArray(skill.excludedProjectIds) ? skill.excludedProjectIds : []).map(String).filter((id) => id !== projectId);
      return collection.updateOne({ _id: skill._id }, { $set: { sourceProjectIds, excludedProjectIds, updatedAt } });
    }));
    await collection.deleteMany({ source: 'project', sourceProjectId: projectId });
  }

  async list(type: string, query: { search?: string; page?: number; limit?: number; published?: string; status?: string; category?: string; proficiency?: string; sortBy?: string; sortOrder?: string }) {
    const collection = this.collection(type); const page = Math.max(1, Number(query.page) || 1); const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const contentType = type as ContentType;
    const filter: Record<string, unknown> = {};
    if (query.published !== undefined) filter.published = query.published === 'true';
    const statusField = contentStatusFields[contentType];
    if (statusField && (query.status === 'active' || query.status === 'inactive')) filter[statusField] = query.status === 'active';
    if (contentType === 'skills') {
      if (query.category?.trim()) filter.category = query.category.trim();
      if (query.proficiency?.trim()) filter.proficiency = query.proficiency.trim();
    }
    if (query.search?.trim()) {
      const searchTerm = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchFields = contentSearchFields[contentType] ?? ['title', 'name', 'description'];
      filter.$or = searchFields.map((field) => ({ [field]: { $regex: searchTerm, $options: 'i' } }));
    }
    const sort: Record<string, 1 | -1> = {};
    if (query.sortBy && contentSortFields[contentType]?.includes(query.sortBy)) {
      sort[query.sortBy] = query.sortOrder === 'desc' ? -1 : 1;
      sort._id = 1;
    } else {
      sort[contentType === 'skills' ? 'displayOrder' : 'order'] = 1;
      sort.createdAt = -1;
    }
    const [items, total] = await Promise.all([collection.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).toArray(), collection.countDocuments(filter)]);
    const responseItems = contentType === 'skills' ? await this.addSkillProjectSummaries(items, false) : items.map((item) => ({ ...item, id: item._id.toString(), _id: undefined }));
    return { items: responseItems, page, limit, total, pages: Math.ceil(total / limit) };
  }

  async publicList(type: string) {
    const collection = this.collection(type);
    const filter = type === 'skills' ? { isPublished: true } : type === 'profile' || type === 'settings' ? {} : { $or: [{ published: true }, { visible: true }, { enabled: true }] };
    const items = await collection.find(filter).sort(type === 'skills' ? { displayOrder: 1, createdAt: -1 } : { order: 1, createdAt: -1 }).toArray();
    return type === 'skills' ? this.addSkillProjectSummaries(items, true) : items.map((item) => ({ ...item, id: item._id.toString(), _id: undefined }));
  }

  async listSkillCategories() {
    const categories = await this.skillCollection().distinct('category', { category: { $type: 'string', $ne: '' } });
    return [...new Set(categories.filter((category): category is string => typeof category === 'string').map((category) => category.trim()).filter(Boolean))].sort((left, right) => left.localeCompare(right));
  }

  async get(type: string, id: string) { if (!isValidObjectId(id)) throw new NotFoundException('Content was not found'); const item = await this.collection(type).findOne({ _id: new Types.ObjectId(id) }); if (!item) throw new NotFoundException('Content was not found'); return { ...item, id: item._id.toString(), _id: undefined }; }

  async create(type: string, input: unknown, administratorId: string) { const data = type === 'skills' ? await this.prepareSkillData(input) : this.contentData(input); const now = new Date(); const result = await this.collection(type).insertOne({ ...data, createdAt: now, updatedAt: now }); await this.activity.record('created', type, administratorId, result.insertedId.toString()); return this.get(type, result.insertedId.toString()); }

  async update(type: string, id: string, input: unknown, administratorId: string) { if (!isValidObjectId(id)) throw new NotFoundException('Content was not found'); const data = type === 'skills' ? await this.prepareSkillData(input, id) : this.contentData(input); const result = await this.collection(type).updateOne({ _id: new Types.ObjectId(id) }, { $set: { ...data, updatedAt: new Date() } }); if (!result.matchedCount) throw new NotFoundException('Content was not found'); await this.activity.record('updated', type, administratorId, id); return this.get(type, id); }

  async remove(type: string, id: string, administratorId: string) { if (!isValidObjectId(id)) throw new NotFoundException('Content was not found'); const result = await this.collection(type).deleteOne({ _id: new Types.ObjectId(id) }); if (!result.deletedCount) throw new NotFoundException('Content was not found'); await this.activity.record('deleted', type, administratorId, id); return { deleted: true }; }
}
