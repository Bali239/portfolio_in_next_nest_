import type { Connection } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import { ActivityService } from '../activity/activity.service.js';
import { ContentService } from './content.service.js';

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

    await service.list('skills', { status: 'inactive', sortBy: 'name', sortOrder: 'desc' });

    expect(collection.find).toHaveBeenCalledWith({ visible: false });
    expect(cursor.sort).toHaveBeenCalledWith({ name: -1, _id: 1 });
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