import mongoose, { Types } from 'mongoose';
import type { Document } from 'mongodb';
import { SKILL_PROFICIENCIES } from '../content/skill.schemas.js';

type SkillDocument = Document & {
  _id: Types.ObjectId;
  name?: string;
  nameKey?: string;
  slug?: string;
  source?: string;
  sourceProjectId?: string;
  sourceProjectIds?: string[];
  projects?: string[];
  proficiency?: unknown;
  legacyProficiency?: unknown;
  [key: string]: unknown;
};

const slugBase = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'skill';
const applying = process.argv.includes('--apply');

async function main() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is required. Set it in the environment or server/.env.');

  await mongoose.connect(uri);
  const collection = mongoose.connection.collection<SkillDocument>('skills');
  const documents = await collection.find({ name: { $type: 'string' } }).sort({ _id: 1 }).toArray();
  const groups = new Map<string, SkillDocument[]>();
  for (const document of documents) {
    const nameKey = String(document.name ?? '').trim().toLowerCase();
    if (!nameKey) continue;
    groups.set(nameKey, [...(groups.get(nameKey) ?? []), document]);
  }

  const usedSlugs = new Set<string>();
  const updates: Array<{ id: Types.ObjectId; set: Record<string, unknown>; unset: Record<string, ''> }> = [];
  const deletes: Types.ObjectId[] = [];
  let legacyNumericLevels = 0;
  let projectOnlySkills = 0;
  let consolidatedProjectRows = 0;

  for (const [nameKey, group] of groups) {
    const manual = group.find((document) => document.source !== 'project');
    const canonical = manual ?? group[0];
    const projectIds = [...new Set(group.flatMap((document) => [
      ...(Array.isArray(document.sourceProjectIds) ? document.sourceProjectIds : []),
      ...(document.sourceProjectId ? [document.sourceProjectId] : []),
    ]).map(String).filter((id) => /^[a-f\d]{24}$/i.test(id)))];
    const set: Record<string, unknown> = {
      nameKey,
      slug: '',
      concepts: Array.isArray(canonical.concepts) ? canonical.concepts : [],
      projects: Array.isArray(canonical.projects) ? canonical.projects : [],
      sourceProjectIds: projectIds,
      excludedProjectIds: Array.isArray(canonical.excludedProjectIds) ? canonical.excludedProjectIds : [],
      featured: typeof canonical.featured === 'boolean' ? canonical.featured : false,
      displayOrder: typeof canonical.displayOrder === 'number' ? canonical.displayOrder : typeof canonical.order === 'number' ? canonical.order : 0,
      isPublished: typeof canonical.isPublished === 'boolean' ? canonical.isPublished : manual ? canonical.visible === true : false,
      updatedAt: new Date(),
    };
    if (!projectIds.length) delete set.sourceProjectIds;
    if (canonical.logo === undefined && typeof canonical.icon === 'string' && canonical.icon.trim()) set.logo = canonical.icon.trim();
    if (canonical.proficiency !== undefined && !SKILL_PROFICIENCIES.includes(canonical.proficiency as typeof SKILL_PROFICIENCIES[number])) {
      set.legacyProficiency = canonical.proficiency;
      if (typeof canonical.proficiency === 'number') legacyNumericLevels++;
    }
    if (canonical.proficiency === undefined && canonical.legacyProficiency !== undefined) set.legacyProficiency = canonical.legacyProficiency;
    if (manual === undefined) projectOnlySkills++;

    const base = slugBase(typeof canonical.slug === 'string' ? canonical.slug : String(canonical.name ?? 'skill'));
    let slug = base;
    let suffix = 2;
    while (usedSlugs.has(slug)) slug = `${base}-${suffix++}`;
    usedSlugs.add(slug);
    set.slug = slug;

    const unset: Record<string, ''> = { icon: '', order: '', visible: '', source: '', sourceProjectId: '', sourceProjectName: '', proficiency: '' };
    if (SKILL_PROFICIENCIES.includes(canonical.proficiency as typeof SKILL_PROFICIENCIES[number])) set.proficiency = canonical.proficiency;
    else delete unset.proficiency;
    updates.push({ id: canonical._id, set, unset });

    for (const document of group) {
      if (document._id.equals(canonical._id)) continue;
      if (document.source === 'project') {
        deletes.push(document._id);
        consolidatedProjectRows++;
      }
    }
  }

  console.log(JSON.stringify({
    mode: applying ? 'apply' : 'dry-run',
    scanned: documents.length,
    canonicalSkills: updates.length,
    projectOnlySkills,
    consolidatedProjectRows,
    legacyNumericLevelsPreserved: legacyNumericLevels,
    uniqueSlugIndex: applying ? 'will be created' : 'not created in dry-run',
  }, null, 2));

  if (applying) {
    for (const update of updates) await collection.updateOne({ _id: update.id }, { $set: update.set, $unset: update.unset });
    if (deletes.length) await collection.deleteMany({ _id: { $in: deletes } });
    await collection.createIndex({ slug: 1 }, { unique: true, sparse: true, name: 'skills_slug_unique' });
  }

  await mongoose.disconnect();
}

main().catch(async (error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Skills migration failed.');
  await mongoose.disconnect().catch(() => undefined);
  process.exitCode = 1;
});
