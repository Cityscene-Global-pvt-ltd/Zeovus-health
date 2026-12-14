import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import { prisma } from '../config/prisma.js';
import { config } from '../config/env.js';

function parseId(raw) {
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : null;
}

export async function getDashboard(_req, res, next) {
  try {
    const [
      pagesCount,
      countriesCount,
      productsCount,
      newsCount,
      enquiriesTotal,
      newEnquiriesCount,
      recentEnquiries,
      topLandingPages,
      topDestinations,
    ] = await Promise.all([
      prisma.page.count(),
      prisma.countryGuide.count({ where: { isActive: true } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.newsArticle.count({ where: { isPublished: true } }),
      prisma.enquiry.count(),
      prisma.enquiry.count({ where: { status: 'NEW' } }),
      prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
      prisma.enquiry.groupBy({
        by: ['landingPage'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
      prisma.enquiry.groupBy({
        by: ['destinationCountry'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        counts: {
          pages: pagesCount,
          countries: countriesCount,
          products: productsCount,
          news: newsCount,
          enquiriesTotal,
          newEnquiries: newEnquiriesCount,
        },
        recentEnquiries,
        attribution: {
          topLandingPages: topLandingPages.map((i) => ({ landingPage: i.landingPage, count: i._count.id })),
          topDestinations: topDestinations.map((i) => ({ destinationCountry: i.destinationCountry, count: i._count.id })),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

/* ==================== PAGES & SECTIONS ==================== */
export async function listPages(_req, res, next) {
  try {
    const pages = await prisma.page.findMany({
      orderBy: { navOrder: 'asc' },
      include: {
        sections: { orderBy: { sortOrder: 'asc' } },
      },
    });
    return res.status(200).json({ success: true, data: pages });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminPage(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid page ID.' });

    const page = await prisma.page.findUnique({
      where: { id },
      include: { sections: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!page) return res.status(404).json({ success: false, message: 'Page not found.' });
    return res.status(200).json({ success: true, data: page });
  } catch (err) {
    return next(err);
  }
}

export async function updatePage(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid page ID.' });

    const { navLabel, eyebrow, h1, lead, metaTitle, metaDescription, canonicalUrl, isActive } = req.body || {};
    const updated = await prisma.page.update({
      where: { id },
      data: {
        ...(navLabel !== undefined ? { navLabel } : {}),
        ...(eyebrow !== undefined ? { eyebrow } : {}),
        ...(h1 !== undefined ? { h1 } : {}),
        ...(lead !== undefined ? { lead } : {}),
        ...(metaTitle !== undefined ? { metaTitle } : {}),
        ...(metaDescription !== undefined ? { metaDescription } : {}),
        ...(canonicalUrl !== undefined ? { canonicalUrl } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      },
      include: { sections: { orderBy: { sortOrder: 'asc' } } },
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function updatePageSection(req, res, next) {
  try {
    const sectionId = parseId(req.params.sectionId);
    if (!sectionId) return res.status(400).json({ success: false, message: 'Invalid section ID.' });

    const {
      eyebrow,
      heading,
      subheading,
      body,
      ctaText,
      ctaUrl,
      secondaryCtaText,
      secondaryCtaUrl,
      imageUrl,
      itemsJson,
      sortOrder,
      isActive,
    } = req.body || {};

    let normalizedItemsJson = itemsJson;
    if (Array.isArray(itemsJson) || (typeof itemsJson === 'object' && itemsJson !== null)) {
      normalizedItemsJson = JSON.stringify(itemsJson);
    }

    const updated = await prisma.pageSection.update({
      where: { id: sectionId },
      data: {
        ...(eyebrow !== undefined ? { eyebrow } : {}),
        ...(heading !== undefined ? { heading } : {}),
        ...(subheading !== undefined ? { subheading } : {}),
        ...(body !== undefined ? { body } : {}),
        ...(ctaText !== undefined ? { ctaText } : {}),
        ...(ctaUrl !== undefined ? { ctaUrl } : {}),
        ...(secondaryCtaText !== undefined ? { secondaryCtaText } : {}),
        ...(secondaryCtaUrl !== undefined ? { secondaryCtaUrl } : {}),
        ...(imageUrl !== undefined ? { imageUrl } : {}),
        ...(normalizedItemsJson !== undefined ? { itemsJson: normalizedItemsJson } : {}),
        ...(sortOrder !== undefined ? { sortOrder: Number(sortOrder) } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      },
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

/* ==================== COUNTRY GUIDES ==================== */
export async function listCountriesAdmin(_req, res, next) {
  try {
    const items = await prisma.countryGuide.findMany({
      orderBy: [{ regionOrder: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    });
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

export async function createCountry(req, res, next) {
  try {
    const b = req.body || {};
    const slug = String(b.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
    if (!slug || !b.name || !b.h1) {
      return res.status(400).json({ success: false, message: 'Slug, country name, and H1 are required.' });
    }
    const referencesJson = Array.isArray(b.references) ? JSON.stringify(b.references) : (b.referencesJson || '[]');
    const created = await prisma.countryGuide.create({
      data: {
        slug,
        name: String(b.name).trim(),
        region: String(b.region || 'Asia').trim(),
        regionOrder: Number(b.regionOrder ?? 3),
        sortOrder: Number(b.sortOrder ?? 0),
        flagImage: String(b.flagImage || `/assets/flags/${slug}.png`),
        eyebrow: String(b.eyebrow || `COUNTRY PAGE / ${String(b.name).toUpperCase()}`),
        h1: String(b.h1).trim(),
        intro: String(b.intro || '').trim(),
        supplyHeading: String(b.supplyHeading || '').trim(),
        supplyBody: String(b.supplyBody || '').trim(),
        regulatoryHeading: String(b.regulatoryHeading || '').trim(),
        regulatoryBody: String(b.regulatoryBody || '').trim(),
        ctaText: String(b.ctaText || `Discuss ${b.name} supply`).trim(),
        ctaUrl: String(b.ctaUrl || '/contact/').trim(),
        referencesJson,
        canonicalUrl: String(b.canonicalUrl || `${config.siteBaseUrl}/pharmaceutical-supply/${slug}/`).trim(),
        metaTitle: String(b.metaTitle || `Finished Medicines for ${b.name} | Zeovus Health`).trim(),
        metaDescription: String(b.metaDescription || '').trim(),
        isActive: b.isActive !== undefined ? Boolean(b.isActive) : true,
      },
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateCountry(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid country ID.' });
    const b = req.body || {};
    const referencesJson = Array.isArray(b.references) ? JSON.stringify(b.references) : b.referencesJson;

    const updated = await prisma.countryGuide.update({
      where: { id },
      data: {
        ...(b.name !== undefined ? { name: String(b.name).trim() } : {}),
        ...(b.region !== undefined ? { region: String(b.region).trim() } : {}),
        ...(b.regionOrder !== undefined ? { regionOrder: Number(b.regionOrder) } : {}),
        ...(b.sortOrder !== undefined ? { sortOrder: Number(b.sortOrder) } : {}),
        ...(b.flagImage !== undefined ? { flagImage: String(b.flagImage) } : {}),
        ...(b.eyebrow !== undefined ? { eyebrow: String(b.eyebrow) } : {}),
        ...(b.h1 !== undefined ? { h1: String(b.h1) } : {}),
        ...(b.intro !== undefined ? { intro: String(b.intro) } : {}),
        ...(b.supplyHeading !== undefined ? { supplyHeading: String(b.supplyHeading) } : {}),
        ...(b.supplyBody !== undefined ? { supplyBody: String(b.supplyBody) } : {}),
        ...(b.regulatoryHeading !== undefined ? { regulatoryHeading: String(b.regulatoryHeading) } : {}),
        ...(b.regulatoryBody !== undefined ? { regulatoryBody: String(b.regulatoryBody) } : {}),
        ...(b.ctaText !== undefined ? { ctaText: String(b.ctaText) } : {}),
        ...(b.ctaUrl !== undefined ? { ctaUrl: String(b.ctaUrl) } : {}),
        ...(referencesJson !== undefined ? { referencesJson } : {}),
        ...(b.canonicalUrl !== undefined ? { canonicalUrl: String(b.canonicalUrl) } : {}),
        ...(b.metaTitle !== undefined ? { metaTitle: String(b.metaTitle) } : {}),
        ...(b.metaDescription !== undefined ? { metaDescription: String(b.metaDescription) } : {}),
        ...(b.isActive !== undefined ? { isActive: Boolean(b.isActive) } : {}),
      },
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteCountry(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid country ID.' });
    await prisma.countryGuide.delete({ where: { id } });
    return res.status(200).json({ success: true, message: 'Country guide deleted.' });
  } catch (err) {
    return next(err);
  }
}

/* ==================== THERAPEUTIC AREAS & DOSAGE FORMS ==================== */
export async function listTherapeuticAreasAdmin(_req, res, next) {
  try {
    const items = await prisma.therapeuticArea.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

export async function createTherapeuticArea(req, res, next) {
  try {
    const b = req.body || {};
    const slug = String(b.slug || b.name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!slug || !b.name || !b.medicineClasses) {
      return res.status(400).json({ success: false, message: 'Name and medicine classes are required.' });
    }
    const created = await prisma.therapeuticArea.create({
      data: {
        slug,
        name: String(b.name).trim(),
        medicineClasses: String(b.medicineClasses).trim(),
        description: b.description ? String(b.description).trim() : null,
        sortOrder: Number(b.sortOrder ?? 0),
        isActive: b.isActive !== undefined ? Boolean(b.isActive) : true,
      },
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateTherapeuticArea(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid ID.' });
    const b = req.body || {};
    const updated = await prisma.therapeuticArea.update({
      where: { id },
      data: {
        ...(b.name !== undefined ? { name: String(b.name).trim() } : {}),
        ...(b.medicineClasses !== undefined ? { medicineClasses: String(b.medicineClasses).trim() } : {}),
        ...(b.description !== undefined ? { description: b.description ? String(b.description).trim() : null } : {}),
        ...(b.sortOrder !== undefined ? { sortOrder: Number(b.sortOrder) } : {}),
        ...(b.isActive !== undefined ? { isActive: Boolean(b.isActive) } : {}),
      },
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTherapeuticArea(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid ID.' });
    await prisma.therapeuticArea.delete({ where: { id } });
    return res.status(200).json({ success: true, message: 'Therapeutic area deleted.' });
  } catch (err) {
    return next(err);
  }
}

/* ==================== PRODUCTS ==================== */
export async function listProductsAdmin(_req, res, next) {
  try {
    const products = await prisma.product.findMany({
      include: { therapeuticArea: { select: { id: true, name: true, slug: true } } },
      orderBy: [{ sortOrder: 'asc' }, { genericName: 'asc' }],
    });
    return res.status(200).json({ success: true, data: products });
  } catch (err) {
    return next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const b = req.body || {};
    if (!b.genericName || !b.strength || !b.dosageForm || !b.packSize || !b.therapeuticAreaId) {
      return res.status(400).json({ success: false, message: 'Generic name, strength, dosage form, pack size, and therapeutic area are required.' });
    }
    const baseSlug = `${b.genericName}-${b.strength}-${b.dosageForm}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const slug = b.slug ? String(b.slug).trim().toLowerCase() : `${baseSlug}-${Date.now().toString().slice(-4)}`;
    const created = await prisma.product.create({
      data: {
        slug,
        genericName: String(b.genericName).trim(),
        strength: String(b.strength).trim(),
        dosageForm: String(b.dosageForm).trim(),
        packSize: String(b.packSize).trim(),
        releaseType: b.releaseType ? String(b.releaseType).trim() : null,
        therapeuticAreaId: Number(b.therapeuticAreaId),
        registrationNotes: b.registrationNotes ? String(b.registrationNotes).trim() : null,
        isFeatured: Boolean(b.isFeatured),
        isActive: b.isActive !== undefined ? Boolean(b.isActive) : true,
        sortOrder: Number(b.sortOrder ?? 0),
      },
      include: { therapeuticArea: { select: { id: true, name: true, slug: true } } },
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid product ID.' });
    const b = req.body || {};
    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(b.genericName !== undefined ? { genericName: String(b.genericName).trim() } : {}),
        ...(b.strength !== undefined ? { strength: String(b.strength).trim() } : {}),
        ...(b.dosageForm !== undefined ? { dosageForm: String(b.dosageForm).trim() } : {}),
        ...(b.packSize !== undefined ? { packSize: String(b.packSize).trim() } : {}),
        ...(b.releaseType !== undefined ? { releaseType: b.releaseType ? String(b.releaseType).trim() : null } : {}),
        ...(b.therapeuticAreaId !== undefined ? { therapeuticAreaId: Number(b.therapeuticAreaId) } : {}),
        ...(b.registrationNotes !== undefined ? { registrationNotes: b.registrationNotes ? String(b.registrationNotes).trim() : null } : {}),
        ...(b.isFeatured !== undefined ? { isFeatured: Boolean(b.isFeatured) } : {}),
        ...(b.isActive !== undefined ? { isActive: Boolean(b.isActive) } : {}),
        ...(b.sortOrder !== undefined ? { sortOrder: Number(b.sortOrder) } : {}),
      },
      include: { therapeuticArea: { select: { id: true, name: true, slug: true } } },
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid product ID.' });
    await prisma.product.delete({ where: { id } });
    return res.status(200).json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    return next(err);
  }
}

/* ==================== NEWS ARTICLES ==================== */
export async function listNewsAdmin(_req, res, next) {
  try {
    const items = await prisma.newsArticle.findMany({
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    });
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

export async function createNews(req, res, next) {
  try {
    const b = req.body || {};
    if (!b.title || !b.excerpt || !b.body) {
      return res.status(400).json({ success: false, message: 'Title, excerpt, and body are required.' });
    }
    const slug = (b.slug || b.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const created = await prisma.newsArticle.create({
      data: {
        slug,
        title: String(b.title).trim(),
        category: String(b.category || 'Export Update').trim(),
        excerpt: String(b.excerpt).trim(),
        body: String(b.body).trim(),
        imageUrl: b.imageUrl ? String(b.imageUrl).trim() : null,
        publishedAt: b.publishedAt ? new Date(b.publishedAt) : new Date(),
        isPublished: b.isPublished !== undefined ? Boolean(b.isPublished) : true,
        metaTitle: b.metaTitle ? String(b.metaTitle).trim() : `${String(b.title).trim()} | Zeovus Health`,
        metaDescription: b.metaDescription ? String(b.metaDescription).trim() : String(b.excerpt).trim(),
      },
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateNews(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid article ID.' });
    const b = req.body || {};
    const updated = await prisma.newsArticle.update({
      where: { id },
      data: {
        ...(b.title !== undefined ? { title: String(b.title).trim() } : {}),
        ...(b.category !== undefined ? { category: String(b.category).trim() } : {}),
        ...(b.excerpt !== undefined ? { excerpt: String(b.excerpt).trim() } : {}),
        ...(b.body !== undefined ? { body: String(b.body).trim() } : {}),
        ...(b.imageUrl !== undefined ? { imageUrl: b.imageUrl ? String(b.imageUrl).trim() : null } : {}),
        ...(b.publishedAt !== undefined ? { publishedAt: b.publishedAt ? new Date(b.publishedAt) : null } : {}),
        ...(b.isPublished !== undefined ? { isPublished: Boolean(b.isPublished) } : {}),
        ...(b.metaTitle !== undefined ? { metaTitle: b.metaTitle ? String(b.metaTitle).trim() : null } : {}),
        ...(b.metaDescription !== undefined ? { metaDescription: b.metaDescription ? String(b.metaDescription).trim() : null } : {}),
      },
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteNews(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid article ID.' });
    await prisma.newsArticle.delete({ where: { id } });
    return res.status(200).json({ success: true, message: 'Article deleted.' });
  } catch (err) {
    return next(err);
  }
}

/* ==================== FAQS ==================== */
export async function listFaqsAdmin(_req, res, next) {
  try {
    const items = await prisma.faqItem.findMany({ orderBy: { sortOrder: 'asc' } });
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

export async function createFaq(req, res, next) {
  try {
    const b = req.body || {};
    if (!b.question || !b.answer) {
      return res.status(400).json({ success: false, message: 'Question and answer are required.' });
    }
    const created = await prisma.faqItem.create({
      data: {
        question: String(b.question).trim(),
        answer: String(b.answer).trim(),
        sortOrder: Number(b.sortOrder ?? 0),
        isActive: b.isActive !== undefined ? Boolean(b.isActive) : true,
      },
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateFaq(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid FAQ ID.' });
    const b = req.body || {};
    const updated = await prisma.faqItem.update({
      where: { id },
      data: {
        ...(b.question !== undefined ? { question: String(b.question).trim() } : {}),
        ...(b.answer !== undefined ? { answer: String(b.answer).trim() } : {}),
        ...(b.sortOrder !== undefined ? { sortOrder: Number(b.sortOrder) } : {}),
        ...(b.isActive !== undefined ? { isActive: Boolean(b.isActive) } : {}),
      },
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteFaq(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid FAQ ID.' });
    await prisma.faqItem.delete({ where: { id } });
    return res.status(200).json({ success: true, message: 'FAQ deleted.' });
  } catch (err) {
    return next(err);
  }
}

/* ==================== SETTINGS & MEDIA & USERS ==================== */
export async function listSettings(_req, res, next) {
  try {
    const rows = await prisma.siteSetting.findMany({ orderBy: { key: 'asc' } });
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

export async function upsertSettings(req, res, next) {
  try {
    const entries = req.body?.settings;
    if (!entries || typeof entries !== 'object') {
      return res.status(400).json({ success: false, message: 'Settings object is required.' });
    }
    const ops = Object.entries(entries).map(([key, value]) =>
      prisma.siteSetting.upsert({
        where: { key },
        update: { value: String(value ?? '') },
        create: { key, value: String(value ?? ''), group: 'general' },
      })
    );
    await prisma.$transaction(ops);
    const updated = await prisma.siteSetting.findMany({ orderBy: { key: 'asc' } });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function listMedia(_req, res, next) {
  try {
    const items = await prisma.mediaAsset.findMany({ orderBy: { createdAt: 'desc' } });
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

export async function uploadMedia(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please attach an image file.' });
    }
    const filePath = `/uploads/media/${req.file.filename}`;
    const created = await prisma.mediaAsset.create({
      data: {
        title: String(req.body?.title || req.file.originalname),
        altText: req.body?.altText ? String(req.body.altText) : null,
        filePath,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        category: String(req.body?.category || 'editorial'),
      },
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function deleteMedia(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid media ID.' });
    const item = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ success: false, message: 'Media asset not found.' });
    await prisma.mediaAsset.delete({ where: { id } });
    if (item.filePath.startsWith('/uploads/')) {
      const diskPath = path.resolve(config.rootDir, item.filePath.replace(/^\/+/, ''));
      if (diskPath.startsWith(config.uploadsDir) && fs.existsSync(diskPath)) {
        fs.unlink(diskPath, () => {});
      }
    }
    return res.status(200).json({ success: true, message: 'Media asset removed.' });
  } catch (err) {
    return next(err);
  }
}

export async function listUsers(_req, res, next) {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });
    return res.status(200).json({ success: true, data: users });
  } catch (err) {
    return next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password || String(password).length < 8) {
      return res.status(400).json({ success: false, message: 'Name, email, and password (8+ chars) are required.' });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const created = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        passwordHash,
        role: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(role) ? role : 'ADMIN',
      },
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}
