import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import { isValidObjectId, Types } from 'mongoose';
import { z } from 'zod';
import { ActivityService } from '../activity/activity.service.js';

export const CONTENT_TYPES = ['skills', 'experience', 'education', 'certificates', 'achievements', 'services', 'testimonials', 'social-links', 'profile', 'contact', 'settings'] as const;
export type ContentType = typeof CONTENT_TYPES[number];
const contentSchema = z.object({}).catchall(z.unknown());
const contentStatusFields: Partial<Record<ContentType, 'published' | 'visible' | 'enabled'>> = {
  skills: 'visible',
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
  skills: ['name', 'category', 'order', 'createdAt'],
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

  async syncProjectSkills(projectId: string, projectName: string, groups: { technologies: string[]; libraries: string[]; tools: string[] }) {
    const collection = this.collection('skills');
    const entries = [
      ...groups.technologies.map((name) => ({ name, category: 'Technology' })),
      ...groups.libraries.map((name) => ({ name, category: 'Library' })),
      ...groups.tools.map((name) => ({ name, category: 'Tool' })),
    ].map((entry) => ({ ...entry, name: entry.name.trim(), nameKey: entry.name.trim().toLowerCase() })).filter((entry) => entry.name);
    const unique = [...new Map(entries.map((entry) => [entry.nameKey, entry])).values()];
    const desiredKeys = unique.map((entry) => entry.nameKey);
    await collection.deleteMany({ source: 'project', sourceProjectId: projectId, nameKey: { $nin: desiredKeys } });
    const now = new Date();
    await Promise.all(unique.map((entry) => collection.updateOne(
      { source: 'project', sourceProjectId: projectId, nameKey: entry.nameKey },
      { $set: { ...entry, source: 'project', sourceProjectId: projectId, sourceProjectName: projectName, visible: true, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    )));
  }

  async removeProjectSkills(projectId: string) {
    await this.collection('skills').deleteMany({ source: 'project', sourceProjectId: projectId });
  }

  async list(type: string, query: { search?: string; page?: number; limit?: number; published?: string; status?: string; sortBy?: string; sortOrder?: string }) {
    const collection = this.collection(type); const page = Math.max(1, Number(query.page) || 1); const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const contentType = type as ContentType;
    const filter: Record<string, unknown> = {};
    if (query.published !== undefined) filter.published = query.published === 'true';
    const statusField = contentStatusFields[contentType];
    if (statusField && (query.status === 'active' || query.status === 'inactive')) filter[statusField] = query.status === 'active';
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
      sort.order = 1;
      sort.createdAt = -1;
    }
    const [items, total] = await Promise.all([collection.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).toArray(), collection.countDocuments(filter)]);
    return { items: items.map((item) => ({ ...item, id: item._id.toString(), _id: undefined })), page, limit, total, pages: Math.ceil(total / limit) };
  }

  async publicList(type: string) { const collection = this.collection(type); const filter = type === 'profile' || type === 'settings' ? {} : { $or: [{ published: true }, { visible: true }, { enabled: true }] }; const items = await collection.find(filter).sort({ order: 1, createdAt: -1 }).toArray(); return items.map((item) => ({ ...item, id: item._id.toString(), _id: undefined })); }

  async get(type: string, id: string) { if (!isValidObjectId(id)) throw new NotFoundException('Content was not found'); const item = await this.collection(type).findOne({ _id: new Types.ObjectId(id) }); if (!item) throw new NotFoundException('Content was not found'); return { ...item, id: item._id.toString(), _id: undefined }; }

  async create(type: string, input: unknown, administratorId: string) { const data = this.contentData(input); const now = new Date(); const result = await this.collection(type).insertOne({ ...data, createdAt: now, updatedAt: now }); await this.activity.record('created', type, administratorId, result.insertedId.toString()); return this.get(type, result.insertedId.toString()); }

  async update(type: string, id: string, input: unknown, administratorId: string) { if (!isValidObjectId(id)) throw new NotFoundException('Content was not found'); const data = this.contentData(input); const result = await this.collection(type).updateOne({ _id: new Types.ObjectId(id) }, { $set: { ...data, updatedAt: new Date() } }); if (!result.matchedCount) throw new NotFoundException('Content was not found'); await this.activity.record('updated', type, administratorId, id); return this.get(type, id); }

  async remove(type: string, id: string, administratorId: string) { if (!isValidObjectId(id)) throw new NotFoundException('Content was not found'); const result = await this.collection(type).deleteOne({ _id: new Types.ObjectId(id) }); if (!result.deletedCount) throw new NotFoundException('Content was not found'); await this.activity.record('deleted', type, administratorId, id); return { deleted: true }; }
}
