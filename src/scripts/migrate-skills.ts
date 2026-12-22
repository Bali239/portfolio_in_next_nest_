import mongoose, { Types } from 'mongoose';
import type { Document } from 'mongodb';

type SkillDocument = Document & {
  _id: Types.ObjectId;
  name?: string;
  category?: string;
  nameKey?: string;
  slug?: string;
  source?: string;
  sourceProjectId?: unknown;
  sourceProjectIds?: unknown[];
  projects?: unknown[];
  startedAt?: unknown;
  expertise?: unknown;
  proficiency?: unknown;
  legacyProficiency?: unknown;
  [key: string]: unknown;
};

const slugBase = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'skill';
const normalizeName = (value: string) => value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
const validObjectId = (value: string) => /^[a-f\d]{24}$/i.test(value);
const normalizedDate = (value: unknown) => {
  if (value === undefined || value === null || value === '') return null;
  const date = value instanceof Date ? value : typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00.000Z`) : null;
  if (!date || Number.isNaN(date.getTime())) return undefined;
  const isoDate = date.toISOString().slice(0, 10);
  return typeof value === 'string' && value !== isoDate ? undefined : date;
};
const applying = process.argv.includes('--apply');

async function main() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is required. Set it in the environment or server/.env.');

  await mongoose.connect(uri);
  const collection = mongoose.connection.collection<SkillDocument>('skills');
  const documents = await collection.find({}).sort({ _id: 1 }).toArray();
  const groups = new Map<string, SkillDocument[]>();
  for (const document of documents) {
    const nameKey = typeof document.name === 'string' ? normalizeName(document.name) : '';
    if (!nameKey) continue;
    groups.set(nameKey, [...(groups.get(nameKey) ?? []), document]);
  }

  const projectReferenceIds = [...new Set(documents.flatMap((document) => [
    ...(Array.isArray(document.projects) ? document.projects : []),
    ...(Array.isArray(document.sourceProjectIds) ? document.sourceProjectIds : []),
    ...(document.sourceProjectId ? [document.sourceProjectId] : []),
  ]).map(String))];
  const invalidProjectReferences = projectReferenceIds.filter((id) => !validObjectId(id));
  const validReferences = projectReferenceIds.filter(validObjectId);
  const existingProjects = validReferences.length ? await mongoose.connection.collection('projects').find({
    _id: { $in: validReferences.map((id) => new Types.ObjectId(id)) },
  }, { projection: { _id: 1, name: 1, slug: 1, publicationStatus: 1, published: 1 } }).toArray() : [];
  const projectById = new Map(existingProjects.map((project) => [project._id.toString(), project]));
  const existingProjectIds = new Set(projectById.keys());
  const missingProjectReferences = validReferences.filter((id) => !existingProjectIds.has(id));
  const inferredAssociationReview = documents.flatMap((document) => {
    const ids = [...new Set([
      ...(Array.isArray(document.sourceProjectIds) ? document.sourceProjectIds : []),
      ...(document.sourceProjectId ? [document.sourceProjectId] : []),
    ].map(String))];
    return ids.map((projectId) => {
      const project = projectById.get(projectId);
      return {
        skillId: document._id.toString(),
        skill: document.name,
        category: document.category,
        projectId,
        project: project?.name ?? 'Missing project',
        projectSlug: project?.slug,
        publicationStatus: project?.publicationStatus ?? (project?.published === false ? 'unpublished legacy' : 'published legacy'),
      };
    });
  });
  const duplicateGroups = [...groups.entries()].filter(([, group]) => group.length > 1).map(([nameKey, group]) => ({
    nameKey,
    records: group.map((document) => ({
      id: document._id.toString(),
      name: document.name,
      source: document.source ?? 'manual/unknown',
      isPublished: document.isPublished === true,
      projects: Array.isArray(document.projects) ? document.projects.map(String) : [],
      inferredProjects: Array.isArray(document.sourceProjectIds) ? document.sourceProjectIds.map(String) : [],
    })),
  }));
  const aliasNameGroups = [
    { label: 'Express Rate Limit / express-rate-limit', names: ['express rate limit', 'express-rate-limit'] },
    { label: 'TanStack Query / TanStack React Query', names: ['tanstack query', 'tanstack react query'] },
    { label: 'Node.js test runner variants', names: ['node.js built-in test runner', 'node.js test runner'] },
  ];
  const aliasReviewGroups = aliasNameGroups.flatMap(({ label, names }) => {
    const records = documents.filter((document) => typeof document.name === 'string' && names.includes(normalizeName(document.name)));
    return records.length > 1 ? [{
      label,
      records: records.map((document) => ({
        id: document._id.toString(),
        name: document.name,
        category: document.category,
        projects: [...new Set([
          ...(Array.isArray(document.projects) ? document.projects : []),
          ...(Array.isArray(document.sourceProjectIds) ? document.sourceProjectIds : []),
          ...(document.sourceProjectId ? [document.sourceProjectId] : []),
        ].map(String))],
      })),
    }] : [];
  });
  const unnamedRecords = documents.filter((document) => typeof document.name !== 'string' || !normalizeName(document.name));
  const missingCategories = documents.filter((document) => typeof document.category !== 'string' || !document.category.trim()).map((document) => document._id.toString());
  const invalidStartDates = documents.filter((document) => normalizedDate(document.startedAt) === undefined).map((document) => document._id.toString());
  const usedSlugs = new Set<string>();
  const updates: Array<{ id: Types.ObjectId; set: Record<string, unknown>; unset: Record<string, ''> }> = [];
  const slugs = new Map<string, string>();
  for (const document of documents) {
    if (typeof document.name !== 'string' || !normalizeName(document.name)) continue;
    const base = slugBase(typeof document.slug === 'string' ? document.slug : document.name);
    let slug = base;
    let suffix = 2;
    while (usedSlugs.has(slug)) slug = `${base}-${suffix++}`;
    usedSlugs.add(slug);
    slugs.set(document._id.toString(), slug);
  }

  for (const [nameKey, group] of groups) {
    if (group.length > 1) continue;
    const canonical = group[0];
    const projectIds = [...new Set((Array.isArray(canonical.projects) ? canonical.projects : []).map(String))];
    const set: Record<string, unknown> = {
      nameKey,
      slug: slugs.get(canonical._id.toString()),
      concepts: Array.isArray(canonical.concepts) ? canonical.concepts : [],
      projects: projectIds,
      featured: typeof canonical.featured === 'boolean' ? canonical.featured : false,
      displayOrder: typeof canonical.displayOrder === 'number' ? canonical.displayOrder : typeof canonical.order === 'number' ? canonical.order : 0,
      isPublished: typeof canonical.isPublished === 'boolean' ? canonical.isPublished : canonical.source === 'project' ? false : canonical.visible === true,
      expertise: typeof canonical.expertise === 'number' && canonical.expertise >= 0 && canonical.expertise <= 100 ? canonical.expertise : null,
      startedAt: normalizedDate(canonical.startedAt),
      updatedAt: new Date(),
    };
    if (canonical.logo === undefined && typeof canonical.icon === 'string' && canonical.icon.trim()) set.logo = canonical.icon.trim();
    if (canonical.expertise !== undefined && (typeof canonical.expertise !== 'number' || canonical.expertise < 0 || canonical.expertise > 100)) set.legacyProficiency = canonical.legacyProficiency ?? canonical.expertise;
    if (canonical.proficiency !== undefined) set.legacyProficiency = canonical.legacyProficiency ?? canonical.proficiency;
    const unset: Record<string, ''> = { icon: '', order: '', visible: '', proficiency: '', experience: '' };
    updates.push({ id: canonical._id, set, unset });
  }

  const report = {
    mode: applying ? 'apply' : 'dry-run',
    scanned: documents.length,
    namedSkills: groups.size,
    skillInventory: documents.map((document) => ({
      id: document._id.toString(),
      name: document.name,
      category: document.category,
      source: document.source ?? (document.sourceProjectId || document.sourceProjectIds?.length ? 'project-derived' : 'manual/unknown'),
      isPublished: document.isPublished === true,
      expertise: typeof document.expertise === 'number' ? document.expertise : null,
      startedAt: document.startedAt ?? null,
    })),
    duplicateGroups,
    aliasReviewGroups,
    unnamedRecordIds: unnamedRecords.map((document) => document._id.toString()),
    missingCategoryIds: missingCategories,
    invalidStartDateIds: invalidStartDates,
    invalidProjectReferences,
    missingProjectReferences,
    expertiseUnset: documents.filter((document) => typeof document.expertise !== 'number' || document.expertise < 0 || document.expertise > 100).length,
    explicitProjectAssociations: documents.reduce((total, document) => total + (Array.isArray(document.projects) ? document.projects.length : 0), 0),
    inferredAssociationsKeptPrivate: documents.reduce((total, document) => total + (Array.isArray(document.sourceProjectIds) ? document.sourceProjectIds.length : 0), 0),
    inferredAssociationReview,
    plannedUpdates: updates.length,
    deletions: 0,
    backupCollection: applying ? 'created before updates' : 'created only with --apply',
  };
  console.log(JSON.stringify(report, null, 2));

  if (applying) {
    if (duplicateGroups.length || aliasReviewGroups.length || unnamedRecords.length || missingCategories.length || invalidStartDates.length || invalidProjectReferences.length || missingProjectReferences.length) {
      throw new Error('Migration refused: review duplicate/alias records, missing fields, dates, and project references before applying.');
    }
    const backupCollectionName = `skills_backup_${new Date().toISOString().replace(/[-:.TZ]/g, '')}`;
    const backup = await mongoose.connection.createCollection(backupCollectionName);
    if (documents.length) await backup.insertMany(documents, { ordered: true });
    const backupCount = await backup.countDocuments();
    if (backupCount !== documents.length) throw new Error(`Backup verification failed: expected ${documents.length} documents, found ${backupCount}.`);
    const backupIds = new Set((await backup.find({}, { projection: { _id: 1 } }).toArray()).map((document) => document._id.toString()));
    if (documents.some((document) => !backupIds.has(document._id.toString()))) throw new Error('Backup verification failed: one or more source document IDs are missing.');
    for (const update of updates) {
      const result = await collection.updateOne({ _id: update.id }, { $set: update.set, $unset: update.unset });
      if (result.matchedCount !== 1) throw new Error(`Migration update failed for skill ${update.id.toString()}.`);
    }
    await collection.createIndex({ nameKey: 1 }, { unique: true, name: 'skills_name_key_unique' });
    await collection.createIndex({ slug: 1 }, { unique: true, sparse: true, name: 'skills_slug_unique' });
    const migrated = await collection.find({}).toArray();
    const migratedNames = migrated.map((document) => String(document.nameKey ?? ''));
    const migratedSlugs = migrated.map((document) => String(document.slug ?? ''));
    const migratedProjectIds = [...new Set(migrated.flatMap((document) => [
      ...(Array.isArray(document.projects) ? document.projects : []),
      ...(Array.isArray(document.sourceProjectIds) ? document.sourceProjectIds : []),
      ...(document.sourceProjectId ? [document.sourceProjectId] : []),
    ]).map(String))];
    const migratedValidIds = migratedProjectIds.filter(validObjectId);
    const verifiedProjects = migratedValidIds.length ? await mongoose.connection.collection('projects').find({
      _id: { $in: migratedValidIds.map((id) => new Types.ObjectId(id)) },
    }, { projection: { _id: 1 } }).toArray() : [];
    const verifiedProjectIds = new Set(verifiedProjects.map((project) => project._id.toString()));
    const failedChecks = {
      countUnchanged: migrated.length !== documents.length,
      normalizedNamesUnique: new Set(migratedNames).size !== migratedNames.length,
      slugsUnique: new Set(migratedSlugs).size !== migratedSlugs.length,
      invalidExpertise: migrated.some((document) => document.expertise !== null && document.expertise !== undefined && (typeof document.expertise !== 'number' || document.expertise < 0 || document.expertise > 100)),
      invalidStartDate: migrated.some((document) => normalizedDate(document.startedAt) === undefined),
      invalidProjectIds: migratedProjectIds.some((id) => !validObjectId(id)),
      missingProjectIds: migratedValidIds.some((id) => !verifiedProjectIds.has(id)),
    };
    if (Object.values(failedChecks).some(Boolean)) throw new Error(`Post-migration verification failed: ${JSON.stringify(failedChecks)}`);
    console.log(JSON.stringify({ backupCollection: backupCollectionName, backupCount, updated: updates.length, deleted: 0, verifiedCount: migrated.length, failedChecks }, null, 2));
  }

  await mongoose.disconnect();
}

main().catch(async (error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Skills migration failed.');
  await mongoose.disconnect().catch(() => undefined);
  process.exitCode = 1;
});
