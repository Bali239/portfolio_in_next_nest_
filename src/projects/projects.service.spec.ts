import { Types, type Model } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import { ContentService } from '../content/content.service.js';
import type { ProjectDocument } from './project.schema.js';
import { ProjectsService } from './projects.service.js';

describe('ProjectsService.delete', () => {
  it('cleans skill references before deleting a project and leaves it intact if cleanup fails', async () => {
    const projectId = new Types.ObjectId().toString();
    const project = { _id: new Types.ObjectId(projectId) };
    const findById = vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(project) });
    const findByIdAndDelete = vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(project) });
    const removeProjectSkills = vi.fn().mockResolvedValue(undefined);
    const service = new ProjectsService(
      { findById, findByIdAndDelete } as unknown as Model<ProjectDocument>,
      { removeProjectSkills } as unknown as ContentService,
    );

    await expect(service.delete(projectId)).resolves.toEqual({ deleted: true });
    expect(removeProjectSkills).toHaveBeenCalledWith(projectId);
    expect(removeProjectSkills.mock.invocationCallOrder[0]).toBeLessThan(findByIdAndDelete.mock.invocationCallOrder[0]);

    const failedDelete = vi.fn().mockReturnValue({ exec: vi.fn() });
    const cleanupError = new Error('Association cleanup failed');
    const blockedService = new ProjectsService(
      { findById, findByIdAndDelete: failedDelete } as unknown as Model<ProjectDocument>,
      { removeProjectSkills: vi.fn().mockRejectedValue(cleanupError) } as unknown as ContentService,
    );
    await expect(blockedService.delete(projectId)).rejects.toBe(cleanupError);
    expect(failedDelete).not.toHaveBeenCalled();
  });
});