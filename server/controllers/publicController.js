import { prisma } from '../config/prisma.js';
import { config } from '../config/env.js';
import { createCaptchaChallenge } from '../services/captchaService.js';

function safeParseJson(str, fallback = []) {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function serializePage(page) {
  if (!page) return null;
  return {
    ...page,
    sections: (page.sections || [])
      .filter((s) => s.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((s) => ({
        ...s,
        items: safeParseJson(s.itemsJson, []),
      })),
  };
}

function serializeCountry(country) {
  if (!country) return null;
  return {
    ...country,
    references: safeParseJson(country.referencesJson, []),
  };
}

export async function getBootstrap(_req, res, next) {
  try {
    const [settingsRows, navPages, authorities, productCount, areas] = await Promise.all([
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
      prisma.qualityAuthority.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.therapeuticArea.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
        select: { slug: true, name: true },
        take: 6,
      }),
    ]);

    const settings = settingsRows.reduce((acc, row) => {
      acc[row.key] = row.value;
      return acc;
    }, {});

    return res.status(200).json({
      success: true,
      data: {
        settings,
        navigation: navPages,
        qualityAuthorities: authorities,
        featuredAreas: areas,
        stats: {
          activeProductCount: productCount,
        },
        security: {
          captchaMode: config.turnstileSiteKey && config.turnstileSecretKey ? 'turnstile' : 'challenge',
          turnstileSiteKey: config.turnstileSiteKey || null,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPageBySlug(req, res, next) {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const page = await prisma.page.findFirst({
      where: { slug, isActive: true },
      include: {
        sections: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!page) {
      return res.status(404).json({ success: false, message: 'Page not found.' });
    }

    return res.status(200).json({ success: true, data: serializePage(page) });
  } catch (err) {
    return next(err);
  }
}

export async function getCountries(_req, res, next) {
  try {
    const countries = await prisma.countryGuide.findMany({
      where: { isActive: true },
      orderBy: [{ regionOrder: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    });

    return res.status(200).json({
      success: true,
      data: countries.map(serializeCountry),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getCountryBySlug(req, res, next) {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const country = await prisma.countryGuide.findFirst({
      where: { slug, isActive: true },
    });

    if (!country) {
      return res.status(404).json({ success: false, message: 'Country guide not found.' });
    }

    return res.status(200).json({ success: true, data: serializeCountry(country) });
  } catch (err) {
    return next(err);
  }
}

export async function getProductsCatalog(req, res, next) {
  try {
    const search = String(req.query.q || '').trim();
    const areaSlug = String(req.query.area || '').trim().toLowerCase();
    const dosage = String(req.query.dosage || '').trim();

    const [therapeuticAreas, dosageForms, products] = await Promise.all([
      prisma.therapeuticArea.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.dosageForm.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.product.findMany({
        where: {
          isActive: true,
          ...(areaSlug ? { therapeuticArea: { slug: areaSlug } } : {}),
          ...(dosage ? { dosageForm: { contains: dosage } } : {}),
          ...(search
            ? {
                OR: [
                  { genericName: { contains: search } },
                  { strength: { contains: search } },
                  { dosageForm: { contains: search } },
                  { therapeuticArea: { name: { contains: search } } },
                ],
              }
            : {}),
        },
        include: {
          therapeuticArea: {
            select: { id: true, slug: true, name: true },
          },
        },
        orderBy: [{ sortOrder: 'asc' }, { genericName: 'asc' }],
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        therapeuticAreas,
        dosageForms,
        products,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getNewsList(req, res, next) {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit || '20', 10) || 20, 1), 50);
    const articles = await prisma.newsArticle.findMany({
      where: { isPublished: true },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: limit,
    });

    return res.status(200).json({ success: true, data: articles });
  } catch (err) {
    return next(err);
  }
}

export async function getNewsBySlug(req, res, next) {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const article = await prisma.newsArticle.findFirst({
      where: { slug, isPublished: true },
    });

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found.' });
    }

    return res.status(200).json({ success: true, data: article });
  } catch (err) {
    return next(err);
  }
}

export async function getFaqs(_req, res, next) {
  try {
    const faqs = await prisma.faqItem.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
    return res.status(200).json({ success: true, data: faqs });
  } catch (err) {
    return next(err);
  }
}

export async function getCaptchaChallenge(_req, res) {
  const challenge = createCaptchaChallenge();
  res.set('Cache-Control', 'no-store');
  return res.status(200).json({ success: true, data: challenge });
}
