import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import { isValidObjectId, Types } from 'mongoose';
import { z } from 'zod';
import { ActivityService } from '../activity/activity.service.js';

export const CONTENT_TYPES = ['skills', 'experience', 'education', 'certificates', 'achievements', 'services', 'testimonials', 'social-links', 'profile', 'contact', 'settings'] as const;
export type ContentType = typeof CONTENT_TYPES[number];
const contentSchema = z.object({}).catchall(z.unknown());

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

  async list(type: string, query: { search?: string; page?: number; limit?: number; published?: string }) {
    const collection = this.collection(type); const page = Math.max(1, Number(query.page) || 1); const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const filter: Record<string, unknown> = {};
    if (query.published !== undefined) filter.published = query.published === 'true';
    if (query.search?.trim()) filter.$or = [{ title: { $regex: query.search.trim(), $options: 'i' } }, { name: { $regex: query.search.trim(), $options: 'i' } }, { description: { $regex: query.search.trim(), $options: 'i' } }];
    const [items, total] = await Promise.all([collection.find(filter).sort({ order: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(), collection.countDocuments(filter)]);
    return { items: items.map((item) => ({ ...item, id: item._id.toString(), _id: undefined })), page, limit, total, pages: Math.ceil(total / limit) };
  }

  async publicList(type: string) { const collection = this.collection(type); const filter = type === 'profile' || type === 'settings' ? {} : { $or: [{ published: true }, { visible: true }, { enabled: true }] }; const items = await collection.find(filter).sort({ order: 1, createdAt: -1 }).toArray(); return items.map((item) => ({ ...item, id: item._id.toString(), _id: undefined })); }

  async get(type: string, id: string) { if (!isValidObjectId(id)) throw new NotFoundException('Content was not found'); const item = await this.collection(type).findOne({ _id: new Types.ObjectId(id) }); if (!item) throw new NotFoundException('Content was not found'); return { ...item, id: item._id.toString(), _id: undefined }; }

  async create(type: string, input: unknown, administratorId: string) { const data = this.contentData(input); const now = new Date(); const result = await this.collection(type).insertOne({ ...data, createdAt: now, updatedAt: now }); await this.activity.record('created', type, administratorId, result.insertedId.toString()); return this.get(type, result.insertedId.toString()); }

  async update(type: string, id: string, input: unknown, administratorId: string) { if (!isValidObjectId(id)) throw new NotFoundException('Content was not found'); const data = this.contentData(input); const result = await this.collection(type).updateOne({ _id: new Types.ObjectId(id) }, { $set: { ...data, updatedAt: new Date() } }); if (!result.matchedCount) throw new NotFoundException('Content was not found'); await this.activity.record('updated', type, administratorId, id); return this.get(type, id); }

  async remove(type: string, id: string, administratorId: string) { if (!isValidObjectId(id)) throw new NotFoundException('Content was not found'); const result = await this.collection(type).deleteOne({ _id: new Types.ObjectId(id) }); if (!result.deletedCount) throw new NotFoundException('Content was not found'); await this.activity.record('deleted', type, administratorId, id); return { deleted: true }; }
}
