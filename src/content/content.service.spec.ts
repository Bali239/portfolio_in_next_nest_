import type { Connection } from 'mongoose';
import { Types } from 'mongoose';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { ActivityService } from '../activity/activity.service.js';
import { calculateSkillExperience, ContentService } from './content.service.js';

describe('ContentService.list', () => {
  it('filters status and sorts only by an allowlisted field', async () => {
    const cursor = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      toArray: vi.fn().mockResolvedValue([]),
    };
    const collection = {
      find: vi.fn().mockReturnValue(cursor),
      countDocuments: vi.fn().mockResolvedValue(0),
    };
    const connection = { collection: vi.fn().mockReturnValue(collection) } as unknown as Connection;
    const service = new ContentService(connection, {} as ActivityService);

    await service.list('skills', { status: 'inactive', category: 'Frontend Development', sortBy: 'name', sortOrder: 'desc' });

    expect(collection.find).toHaveBeenCalledWith({ isPublished: false, category: 'Frontend Development' });
    expect(cursor.sort).toHaveBeenCalledWith({ name: -1, _id: 1 });
  });

  it('uses display order for skills while preserving other content status fields', async () => {
    const cursor = { sort: vi.fn().mockReturnThis(), skip: vi.fn().mockReturnThis(), limit: vi.fn().mockReturnThis(), toArray: vi.fn().mockResolvedValue([]) };
    const collection = { find: vi.fn().mockReturnValue(cursor), countDocuments: vi.fn().mockResolvedValue(0) };
    const connection = { collection: vi.fn().mockReturnValue(collection) } as unknown as Connection;
    const service = new ContentService(connection, {} as ActivityService);

    await service.list('skills', {});
    await service.list('experience', { status: 'active' });

    expect(cursor.sort).toHaveBeenNthCalledWith(1, { displayOrder: 1, createdAt: -1 });
    expect(collection.find).toHaveBeenLastCalledWith({ published: true });
  });

  it('ignores unsupported status and sort parameters while preserving default ordering', async () => {
    const cursor = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      toArray: vi.fn().mockResolvedValue([]),
    };
    const collection = {
      find: vi.fn().mockReturnValue(cursor),
      countDocuments: vi.fn().mockResolvedValue(0),
    };
    const connection = { collection: vi.fn().mockReturnValue(collection) } as unknown as Connection;
    const service = new ContentService(connection, {} as ActivityService);

    await service.list('profile', { status: 'inactive', sortBy: '$where', sortOrder: 'desc' });

    expect(collection.find).toHaveBeenCalledWith({});
    expect(cursor.sort).toHaveBeenCalledWith({ order: 1, createdAt: -1 });
  });

  it('searches relevant content fields and treats user input as literal text', async () => {
    const cursor = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      toArray: vi.fn().mockResolvedValue([]),
    };
    const collection = {
      find: vi.fn().mockReturnValue(cursor),
      countDocuments: vi.fn().mockResolvedValue(0),
    };
    const connection = { collection: vi.fn().mockReturnValue(collection) } as unknown as Connection;
    const service = new ContentService(connection, {} as ActivityService);

    await service.list('experience', { search: 'Acme (Corp)' });

    expect(collection.find).toHaveBeenCalledWith({ $or: [
      { company: { $regex: 'Acme \\(Corp\\)', $options: 'i' } },
      { position: { $regex: 'Acme \\(Corp\\)', $options: 'i' } },
      { employmentType: { $regex: 'Acme \\(Corp\\)', $options: 'i' } },
      { location: { $regex: 'Acme \\(Corp\\)', $options: 'i' } },
      { description: { $regex: 'Acme \\(Corp\\)', $options: 'i' } },
    ] });
  });
});

describe('ContentService skills', () => {
  it('returns normalized, non-empty category options from stored skills', async () => {
    const collection = { distinct: vi.fn().mockResolvedValue(['Backend', ' Frontend ', '', 'Backend', '   ']) };
    const connection = { collection: vi.fn().mockReturnValue(collection) } as unknown as Connection;
    const service = new ContentService(connection, {} as ActivityService);

    await expect(service.listSkillCategories()).resolves.toEqual(['Backend', 'Frontend', 'Language']);
  });

  it('publishes only explicitly published skills and only published related projects', async () => {
    const skillId = new Types.ObjectId();
    const publishedProjectId = new Types.ObjectId();
    const draftProjectId = new Types.ObjectId();
    const inferredOnlyProjectId = new Types.ObjectId();
    const skillsCursor = { sort: vi.fn().mockReturnThis(), toArray: vi.fn().mockResolvedValue([{
      _id: skillId,
      name: 'React.js',
      isPublished: true,
      projects: [publishedProjectId.toString(), draftProjectId.toString()],
      sourceProjectIds: [publishedProjectId.toString(), draftProjectId.toString(), inferredOnlyProjectId.toString()],
      excludedProjectIds: [],
    }]) };
    const skillsCollection = { find: vi.fn().mockReturnValue(skillsCursor) };
    const projectsCollection = {
      find: vi.fn().mockReturnValue({ toArray: vi.fn().mockResolvedValue([{ _id: publishedProjectId, name: 'Portfolio', slug: 'portfolio' }]) }),
    };
    const connection = { collection: vi.fn((name: string) => name === 'skills' ? skillsCollection : projectsCollection) } as unknown as Connection;
    const service = new ContentService(connection, {} as ActivityService);

    const result = await service.publicList('skills');

    expect(skillsCollection.find).toHaveBeenCalledWith({ isPublished: true });
    expect(result[0].projects).toEqual([expect.objectContaining({ id: publishedProjectId.toString(), name: 'Portfolio', slug: 'portfolio' })]);
    expect(result[0]).not.toHaveProperty('sourceProjectIds');
    expect(projectsCollection.find.mock.calls[0][0]._id.$in.map((id: Types.ObjectId) => id.toString())).toEqual([publishedProjectId.toString(), draftProjectId.toString()]);
    expect(projectsCollection.find).toHaveBeenCalledWith(expect.objectContaining({ $and: [
      { $or: [{ publicationStatus: 'published' }, { publicationStatus: { $exists: false } }] },
      { published: { $ne: false } },
    ] }), expect.any(Object));
  });

  it('calculates calendar-aware experience and falls back when the date is missing', () => {
    const now = new Date('2026-12-22T12:00:00.000Z');
    expect(calculateSkillExperience('2026-12-04', now)).toBe('18 days');
    expect(calculateSkillExperience('2025-08-01', now)).toBe('1 year, 4 months, 21 days');
    expect(calculateSkillExperience('2024-07-10', now)).toBe('2 years, 5 months, 12 days');
    expect(calculateSkillExperience('2024-02-29', new Date('2024-03-01T12:00:00.000Z'))).toBe('1 day');
    expect(calculateSkillExperience(undefined, now)).toBe('Experience duration not specified');
  });

  it('rejects legacy proficiency values before writing', async () => {
    const collection = { insertOne: vi.fn() };
    const connection = { collection: vi.fn().mockReturnValue(collection) } as unknown as Connection;
    const service = new ContentService(connection, {} as ActivityService);

    await expect(service.create('skills', { name: 'React.js', category: 'Frontend', proficiency: 'Advanced' }, 'admin')).rejects.toBeInstanceOf(BadRequestException);
    expect(collection.insertOne).not.toHaveBeenCalled();
  });

  it('rejects an existing normalized skill name before inserting', async () => {
    const collection = {
      findOne: vi.fn().mockResolvedValue({ _id: new Types.ObjectId() }),
      insertOne: vi.fn(),
    };
    const connection = { collection: vi.fn().mockReturnValue(collection) } as unknown as Connection;
    const service = new ContentService(connection, {} as ActivityService);

    await expect(service.create('skills', { name: '  React  ', category: 'Frontend' }, 'admin')).rejects.toBeInstanceOf(ConflictException);
    expect(collection.findOne).toHaveBeenCalledWith({ nameKey: 'react' });
    expect(collection.insertOne).not.toHaveBeenCalled();
  });

  it('rejects project associations that do not resolve to existing projects', async () => {
    const skillsCollection = { findOne: vi.fn().mockResolvedValue(null), insertOne: vi.fn() };
    const projectsCollection = { find: vi.fn().mockReturnValue({ toArray: vi.fn().mockResolvedValue([]) }) };
    const connection = { collection: vi.fn((name: string) => name === 'skills' ? skillsCollection : projectsCollection) } as unknown as Connection;
    const service = new ContentService(connection, {} as ActivityService);

    await expect(service.create('skills', { name: 'React', category: 'Frontend', projects: ['507f1f77bcf86cd799439011'] }, 'admin')).rejects.toBeInstanceOf(BadRequestException);
    expect(skillsCollection.insertOne).not.toHaveBeenCalled();
  });

  it('creates and edits skills with normalized slugs and publication state', async () => {
    const skillId = new Types.ObjectId();
    const storedSkill = { _id: skillId, name: 'React.js', nameKey: 'react.js', slug: 'react-js', category: 'Frontend', expertise: 90, isPublished: false };
    const collection = {
      findOne: vi.fn(async (filter: Record<string, unknown>) => filter._id instanceof Types.ObjectId ? storedSkill : null),
      insertOne: vi.fn().mockResolvedValue({ insertedId: skillId }),
      updateOne: vi.fn().mockResolvedValue({ matchedCount: 1 }),
    };
    const connection = { collection: vi.fn().mockReturnValue(collection) } as unknown as Connection;
    const record = vi.fn().mockResolvedValue(undefined);
    const activity = { record } as unknown as ActivityService;
    const service = new ContentService(connection, activity);
    const input = { name: 'React.js', category: 'Frontend', expertise: 90, startedAt: '2025-08-01', isPublished: true };

    await service.create('skills', input, 'admin-id');
    await service.update('skills', skillId.toString(), { ...input, isPublished: false }, 'admin-id');

    expect(collection.insertOne).toHaveBeenCalledWith(expect.objectContaining({ slug: 'react-js', expertise: 90, startedAt: new Date('2025-08-01T00:00:00.000Z'), isPublished: true }));
    expect(collection.updateOne).toHaveBeenCalledWith({ _id: skillId }, { $set: expect.objectContaining({ expertise: 90, startedAt: new Date('2025-08-01T00:00:00.000Z'), isPublished: false }) });
    expect(record).toHaveBeenCalledTimes(2);
  });

  it('deletes a skill without mutating project records', async () => {
    const skillId = new Types.ObjectId();
    const collection = { deleteOne: vi.fn().mockResolvedValue({ deletedCount: 1 }) };
    const connection = { collection: vi.fn().mockReturnValue(collection) } as unknown as Connection;
    const record = vi.fn().mockResolvedValue(undefined);
    const activity = { record } as unknown as ActivityService;
    const service = new ContentService(connection, activity);

    await expect(service.remove('skills', skillId.toString(), 'admin-id')).resolves.toEqual({ deleted: true });

    expect(collection.deleteOne).toHaveBeenCalledWith({ _id: skillId });
    expect(record).toHaveBeenCalledWith('deleted', 'skills', 'admin-id', skillId.toString());
  });

  it('removes a deleted project from associations without deleting any skill', async () => {
    const projectId = new Types.ObjectId().toString();
    const otherProjectId = new Types.ObjectId().toString();
    const skill = { _id: new Types.ObjectId(), projects: [projectId, otherProjectId], sourceProjectIds: [projectId], sourceProjectId: projectId, excludedProjectIds: [projectId] };
    const collection = {
      find: vi.fn().mockReturnValue({ toArray: vi.fn().mockResolvedValue([skill]) }),
      updateOne: vi.fn().mockResolvedValue({ matchedCount: 1 }),
      deleteMany: vi.fn(),
    };
    const connection = { collection: vi.fn().mockReturnValue(collection) } as unknown as Connection;
    const service = new ContentService(connection, {} as ActivityService);

    await service.removeProjectSkills(projectId);

    expect(collection.find).toHaveBeenCalledWith({ $or: [
      { projects: { $in: [projectId, new Types.ObjectId(projectId)] } },
      { sourceProjectIds: { $in: [projectId, new Types.ObjectId(projectId)] } },
      { sourceProjectId: { $in: [projectId, new Types.ObjectId(projectId)] } },
      { excludedProjectIds: { $in: [projectId, new Types.ObjectId(projectId)] } },
    ] });
    expect(collection.updateOne).toHaveBeenCalledWith({ _id: skill._id }, { $set: {
      projects: [otherProjectId], sourceProjectIds: [], sourceProjectId: null, excludedProjectIds: [], updatedAt: expect.any(Date),
    } });
    expect(collection.deleteMany).not.toHaveBeenCalled();
  });
});