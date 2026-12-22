import { describe, expect, it } from 'vitest';
import { skillInputSchema } from './skill.schemas.js';

const validSkill = {
  name: 'React.js',
  category: 'Frontend Development',
  proficiency: 'Advanced',
};

describe('skillInputSchema', () => {
  it('accepts standardized proficiency and defaults optional collections and flags', () => {
    expect(skillInputSchema.parse(validSkill)).toMatchObject({
      name: 'React.js',
      concepts: [],
      projects: [],
      featured: false,
      displayOrder: 0,
      isPublished: false,
    });
  });

  it('rejects percentage proficiency, empty categories, invalid URLs, and malformed project IDs', () => {
    expect(skillInputSchema.safeParse({ ...validSkill, proficiency: 95 }).success).toBe(false);
    expect(skillInputSchema.safeParse({ ...validSkill, category: ' ' }).success).toBe(false);
    expect(skillInputSchema.safeParse({ ...validSkill, logo: 'not-a-url' }).success).toBe(false);
    expect(skillInputSchema.safeParse({ ...validSkill, projects: ['invalid'] }).success).toBe(false);
  });
});
