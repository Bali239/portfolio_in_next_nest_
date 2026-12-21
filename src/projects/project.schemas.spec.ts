import { describe, expect, it } from 'vitest';
import { projectInputSchema } from './project.schemas.js';

describe('projectInputSchema project types', () => {
  it('accepts AI and ML as separate project types', () => {
    const result = projectInputSchema.safeParse({
      name: 'Example',
      summary: 'Example project',
      projectTypes: ['ai', 'ml'],
    });

    expect(result.success).toBe(true);
  });

  it('rejects the combined legacy AI/ML project type', () => {
    const result = projectInputSchema.safeParse({
      name: 'Example',
      summary: 'Example project',
      projectTypes: ['ai-ml'],
    });

    expect(result.success).toBe(false);
  });
});
