import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const prisma = new PrismaClient();
const outDir = path.resolve(process.cwd(), 'public/static-api');

function safeParseJson(str, fallback = []) {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function writeJson(relPath, payload) {
  const fullPath = path.join(outDir, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, JSON.stringify({ success: true, data: payload }, null, 2));
}

async function main() {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const [
    settingsRows,
    navPages,
    authorities,
    productCount,
    featuredAreas,
    pages,
    countries,
    therapeuticAreas,
    dosageForms,
    products,
    news,
    faqs,
  ] = await Promise.all([
    prisma.siteSetting.findMany(),
    prisma.page.findMany({
      where: { isActive: true, navLabel: { not: null } },
      orderBy: { navOrder: 'asc' },
      select: {
        slug: true,
        path: true,
        navLabel: true,
        navOrder: true,
        eyebrow: true,
        h1: true,
        lead: true,
        sections: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
          select: { sectionKey: true, heading: true },
        },
      },
    }),
    prisma.qualityAuthority.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.therapeuticArea.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: { slug: true, name: true },
      take: 6,
    }),
    prisma.page.findMany({
      where: { isActive: true },
      include: { sections: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } } },
    }),
    prisma.countryGuide.findMany({
      where: { isActive: true },
      orderBy: [{ regionOrder: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    }),
    prisma.therapeuticArea.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.dosageForm.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.product.findMany({
      where: { isActive: true },
      include: { therapeuticArea: { select: { id: true, slug: true, name: true } } },
      orderBy: [{ sortOrder: 'asc' }, { genericName: 'asc' }],
    }),
    prisma.newsArticle.findMany({
      where: { isPublished: true },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    }),
    prisma.faqItem.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
  ]);

  const settings = settingsRows.reduce((acc, row) => {
    acc[row.key] = row.value;
    return acc;
  }, {});

  writeJson('bootstrap.json', {
    settings,
    navigation: navPages,
    qualityAuthorities: authorities,
    featuredAreas,
    stats: { activeProductCount: productCount },
    security: {
      captchaMode: 'static-challenge',
      turnstileSiteKey: process.env.VITE_TURNSTILE_SITE_KEY || null,
    },
  });

  for (const p of pages) {
    const serialized = {
      ...p,
      sections: (p.sections || []).map((s) => ({
        ...s,
        items: safeParseJson(s.itemsJson, []),
      })),
    };
    writeJson(`pages/${p.slug}.json`, serialized);
  }

  const serializedCountries = countries.map((c) => ({
    ...c,
    references: safeParseJson(c.referencesJson, []),
  }));
  writeJson('countries.json', serializedCountries);
  for (const c of serializedCountries) {
    writeJson(`countries/${c.slug}.json`, c);
  }

  writeJson('products.json', { therapeuticAreas, dosageForms, products });
  writeJson('news.json', news);
  for (const n of news) {
    writeJson(`news/${n.slug}.json`, n);
  }
  writeJson('faqs.json', faqs);

  console.log(`Static API snapshot exported to ${outDir} (${serializedCountries.length} countries, ${pages.length} pages, ${news.length} news).`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
