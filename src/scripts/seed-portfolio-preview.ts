import mongoose, { Types } from 'mongoose';

type PublishField = 'published' | 'visible' | 'enabled';

interface PreviewRecord {
  collection: string;
  id: string;
  fields: Record<string, unknown>;
  match?: Record<string, unknown>;
  publishField?: PublishField;
}

const previewRecords: PreviewRecord[] = [
  {
    collection: 'profile',
    id: '675000000000000000000001',
    fields: {
      fullName: 'Muhammad Bilal',
      professionalTitle: 'Full Stack AI Engineer',
      shortIntroduction: 'Preview copy: I build thoughtful web products across the frontend and backend, with an interest in practical AI engineering.',
      biography: 'Preview biography: I enjoy turning complex ideas into useful digital experiences, from the first interaction to the systems that support it.\n\nThis sample copy is included to preview the About page story layout. Replace it with your own approved biography before using this content publicly.',
      profileImage: '/images/profile.png',
      email: 'bilaldev239@gmail.com',
    },
  },
  {
    collection: 'experience',
    id: '675000000000000000000002',
    match: { company: 'Rev9 Solutions', position: 'MERN Stack Intern' },
    publishField: 'published',
    fields: {
      company: 'Rev9 Solutions',
      position: 'MERN Stack Intern',
      employmentType: 'Full time',
      location: 'City Housing Jhelum',
      startDate: '2026-08-01',
      endDate: '2026-10-31',
      currentlyWorking: false,
      description: 'Preview description: Contributed to full-stack application work while building experience across the MERN stack.',
      responsibilities: [
        'Preview responsibility: Implemented responsive interface features.',
        'Preview responsibility: Connected frontend workflows to application APIs.',
      ],
      technologies: ['MongoDB', 'Express', 'React', 'Node.js', 'TypeScript'],
    },
  },
  {
    collection: 'education',
    id: '675000000000000000000003',
    match: { institution: 'Example institution (preview)', degree: 'Preview: Computer Science studies' },
    publishField: 'published',
    fields: {
      institution: 'Example institution (preview)',
      degree: 'Preview: Computer Science studies',
      fieldOfStudy: 'Sample entry; replace with actual information',
      startDate: '2021-09-01',
      endDate: '2025-06-30',
      description: 'Preview education record for checking the career timeline layout. Replace or remove before public use.',
    },
  },
  {
    collection: 'certificates',
    id: '675000000000000000000004',
    match: { title: 'Preview: Cloud application fundamentals' },
    publishField: 'published',
    fields: {
      title: 'Preview: Cloud application fundamentals',
      issuingOrganization: 'Sample issuer (preview only)',
      issueDate: '2025-04-15',
      description: 'Sample certificate record for previewing recognition details and date formatting. Not a real credential.',
    },
  },
  {
    collection: 'certificates',
    id: '675000000000000000000005',
    match: { title: 'Preview: TypeScript application development' },
    publishField: 'published',
    fields: {
      title: 'Preview: TypeScript application development',
      issuingOrganization: 'Sample issuer (preview only)',
      issueDate: '2024-11-02',
      description: 'Sample certificate record. Replace with a verified certificate and credential link before public use.',
    },
  },
  {
    collection: 'achievements',
    id: '675000000000000000000006',
    match: { title: 'Preview: Product engineering showcase' },
    publishField: 'published',
    fields: {
      title: 'Preview: Product engineering showcase',
      organization: 'Sample organization (preview only)',
      date: '2025-08-01',
      description: 'Sample achievement record to preview the recognition layout. Not a real award or accomplishment.',
    },
  },
  {
    collection: 'services',
    id: '675000000000000000000007',
    match: { title: 'Preview: Full-stack product development' },
    publishField: 'visible',
    fields: {
      title: 'Preview: Full-stack product development',
      description: 'Sample service copy covering interface, API, and data-layer implementation. Replace with a service you actually offer.',
      features: ['Preview content', 'Frontend and backend delivery', 'Responsive product interfaces'],
    },
  },
  {
    collection: 'services',
    id: '675000000000000000000008',
    match: { title: 'Preview: AI product integration' },
    publishField: 'visible',
    fields: {
      title: 'Preview: AI product integration',
      description: 'Sample service copy for previewing this section. Replace it with an accurate description before public use.',
      features: ['Preview content', 'Model API integration', 'Application workflow design'],
    },
  },
  {
    collection: 'testimonials',
    id: '675000000000000000000009',
    match: { clientName: 'Sample reviewer (preview only)' },
    publishField: 'visible',
    fields: {
      clientName: 'Sample reviewer (preview only)',
      designation: 'Replace with a real role',
      company: 'Preview content',
      content: 'Preview testimonial only. Replace this sample with approved feedback from a real client or collaborator before public use.',
    },
  },
  {
    collection: 'testimonials',
    id: '67500000000000000000000a',
    match: { clientName: 'Sample collaborator (preview only)' },
    publishField: 'visible',
    fields: {
      clientName: 'Sample collaborator (preview only)',
      designation: 'Replace with a real role',
      company: 'Preview content',
      content: 'This sample exists only to show how multiple testimonials render. Replace it with approved, genuine feedback before public use.',
    },
  },
  {
    collection: 'social-links',
    id: '67500000000000000000000b',
    match: { url: 'https://example.com/preview-profile' },
    publishField: 'enabled',
    fields: {
      platform: 'Website',
      label: 'Example profile (preview only)',
      url: 'https://example.com/preview-profile',
      order: 0,
    },
  },
  {
    collection: 'contact',
    id: '67500000000000000000000c',
    match: { email: 'bilaldev239@gmail.com' },
    publishField: 'visible',
    fields: {
      headline: 'Have a project in mind?',
      intro: 'Preview contact copy. Replace it with your preferred invitation before public use.',
      email: 'bilaldev239@gmail.com',
      availabilityMessage: 'Preview availability copy; update this to reflect your current availability.',
    },
  },
  {
    collection: 'settings',
    id: '67500000000000000000000d',
    match: { websiteTitle: 'Portfolio preview settings' },
    fields: {
      websiteTitle: 'Portfolio preview settings',
      websiteDescription: 'Sample site settings seeded for preview purposes.',
      seoTitle: 'Portfolio preview',
      seoDescription: 'Preview metadata; replace before public use.',
      maintenanceMode: false,
    },
  },
];

async function seedPortfolioPreview() {
  if (!process.argv.includes('--publish')) {
    throw new Error('This script publishes preview content immediately. Run it with --publish to continue.');
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to publish preview content while NODE_ENV=production.');
  }

  const mongoUri = process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/portfolio';
  await mongoose.connect(mongoUri);

  const timestamp = new Date();
  const result = { inserted: 0, refreshed: 0, alreadyPresent: 0, publishedExisting: 0 };

  for (const record of previewRecords) {
    const collection = mongoose.connection.collection(record.collection);
    const seedId = new Types.ObjectId(record.id);
    const seededRecord = await collection.findOne({ _id: seedId });

    if (seededRecord) {
      await collection.updateOne(
        { _id: seedId },
        { $set: { ...record.fields, ...(record.publishField ? { [record.publishField]: true } : {}), updatedAt: timestamp } },
      );
      result.refreshed += 1;
      continue;
    }

    const existingRecord = record.match ? await collection.findOne(record.match) : null;
    if (existingRecord) {
      const publishField = record.publishField;
      if (publishField && existingRecord[publishField] !== true) {
        await collection.updateOne(
          { _id: existingRecord._id },
          { $set: { [publishField]: true, updatedAt: timestamp } },
        );
        result.publishedExisting += 1;
      } else {
        result.alreadyPresent += 1;
      }
      continue;
    }

    await collection.insertOne({
      ...record.fields,
      ...(record.publishField ? { [record.publishField]: true } : {}),
      _id: seedId,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    result.inserted += 1;
  }

  console.log(JSON.stringify({
    message: 'Portfolio preview content is published.',
    collections: [...new Set(previewRecords.map((record) => record.collection))],
    excludedCollections: ['projects', 'skills'],
    ...result,
  }, null, 2));

  await mongoose.disconnect();
}

seedPortfolioPreview().catch(async (error: unknown) => {
  console.error('Portfolio preview seed failed', error);
  await mongoose.disconnect().catch(() => undefined);
  process.exitCode = 1;
});