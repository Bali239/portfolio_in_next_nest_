import { describe, expect, it } from 'vitest';
import { skillInputSchema } from './skill.schemas.js';

const validSkill = {
  name: 'React.js',
  category: 'Frontend Development',
};

describe('skillInputSchema', () => {
  it('accepts unset expertise and defaults optional collections and flags', () => {
    expect(skillInputSchema.parse(validSkill)).toMatchObject({
      name: 'React.js',
      concepts: [],
      projects: [],
      featured: false,
      displayOrder: 0,
      isPublished: false,
    });
    expect(skillInputSchema.parse(validSkill)).not.toHaveProperty('expertise');
    expect(skillInputSchema.parse(validSkill)).not.toHaveProperty('startedAt');
  });

  it('accepts bounded expertise and valid start dates', () => {
    expect(skillInputSchema.parse({ ...validSkill, expertise: 0, startedAt: '2024-02-29' })).toMatchObject({ expertise: 0, startedAt: '2024-02-29' });
    expect(skillInputSchema.parse({ ...validSkill, expertise: 100 }).expertise).toBe(100);
    expect(skillInputSchema.parse({ ...validSkill, expertise: null }).expertise).toBeNull();
    expect(skillInputSchema.parse({ ...validSkill, logo: null }).logo).toBeNull();
  });

  it('rejects out-of-range expertise, invalid dates, duplicate project IDs, empty categories, and invalid URLs', () => {
    const projectId = '507f1f77bcf86cd799439011';
    expect(skillInputSchema.safeParse({ ...validSkill, expertise: -1 }).success).toBe(false);
    expect(skillInputSchema.safeParse({ ...validSkill, expertise: 101 }).success).toBe(false);
    expect(skillInputSchema.safeParse({ ...validSkill, startedAt: '2024-02-30' }).success).toBe(false);
    expect(skillInputSchema.safeParse({ ...validSkill, startedAt: '2999-01-01' }).success).toBe(false);
    expect(skillInputSchema.safeParse({ ...validSkill, category: ' ' }).success).toBe(false);
    expect(skillInputSchema.safeParse({ ...validSkill, logo: 'not-a-url' }).success).toBe(false);
    expect(skillInputSchema.safeParse({ ...validSkill, projects: ['invalid'] }).success).toBe(false);
    expect(skillInputSchema.safeParse({ ...validSkill, projects: [projectId, projectId] }).success).toBe(false);
    expect(skillInputSchema.safeParse({ ...validSkill, proficiency: 'Advanced' }).success).toBe(false);
  });
});
