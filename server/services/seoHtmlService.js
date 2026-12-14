import { prisma } from '../config/prisma.js';
import { config } from '../config/env.js';

export function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonParse(str, fallback = []) {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export async function getOrganizationSchema() {
  const settingsRows = await prisma.siteSetting.findMany();
  const settings = settingsRows.reduce((acc, row) => {
    acc[row.key] = row.value;
    return acc;
  }, {});

  const baseUrl = config.siteBaseUrl;
  const companyName = settings.company_name || 'Zeovus Health';
  const parentName = settings.parent_organization_name || 'Zeovus Group';
  const parentUrl = settings.parent_organization_url || 'https://www.zeovus.com/businesses';
  const logoPath = settings.logo_url || '/assets/zeovus-health-logo.png';
  const logoUrl = logoPath.startsWith('http') ? logoPath : `${baseUrl}${logoPath}`;
  const contactEmail = settings.contact_email || 'info@zeovushealth.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${baseUrl}/#organization`,
    name: companyName,
    url: `${baseUrl}/`,
    logo: {
      '@type': 'ImageObject',
      url: logoUrl,
    },
    email: contactEmail,
    parentOrganization: {
      '@type': 'Organization',
      name: parentName,
      url: parentUrl,
    },
  };
}

export async function buildRouteSeoPayload(pathname) {
  const normalized = pathname === '/' ? '/' : `${pathname.replace(/\/+$/, '')}/`;
  const baseUrl = config.siteBaseUrl;

  // 1. Check main CMS pages
  const page = await prisma.page.findFirst({
    where: { path: normalized, isActive: true },
    include: {
      sections: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
    },
  });

  if (page) {
    const orgSchema = normalized === '/' ? await getOrganizationSchema() : null;
    const extraBlocks = [];

    if (page.slug === 'about') {
      const countries = await prisma.countryGuide.findMany({
        where: { isActive: true },
        orderBy: [{ regionOrder: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
      });
      const byRegion = new Map();
      for (const c of countries) {
        if (!byRegion.has(c.region)) byRegion.set(c.region, []);
        byRegion.get(c.region).push(c);
      }
      const regionHtml = Array.from(byRegion.entries())
        .map(([region, list]) => {
          const items = list
            .map(
              (c) =>
                `<li><a href="/pharmaceutical-supply/${escapeHtml(c.slug)}/"><img src="${escapeHtml(c.flagImage)}" alt="" width="24" height="16" /> <span>${escapeHtml(c.name)}</span></a></li>`
            )
            .join('');
          return `<div><h3>${escapeHtml(region)}</h3><ul>${items}</ul></div>`;
        })
        .join('');
      extraBlocks.push(
        `<section aria-labelledby="global-outlook-heading"><h2 id="global-outlook-heading">Our Global Outlook</h2><p>Explore finished medicines, commercial packs and registration requirements by country.</p>${regionHtml}</section>`
      );
    }

    if (page.slug === 'products') {
      const [areas, forms] = await Promise.all([
        prisma.therapeuticArea.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
        prisma.dosageForm.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
      ]);
      const areaRows = areas
        .map((a) => `<tr><td>${escapeHtml(a.name)}</td><td>${escapeHtml(a.medicineClasses)}</td></tr>`)
        .join('');
      const formItems = forms.map((f) => `<li>${escapeHtml(f.category)}: ${escapeHtml(f.name)}</li>`).join('');
      extraBlocks.push(
        `<section><h2>Explore therapeutic areas</h2><table><thead><tr><th>Therapeutic area</th><th>Medicine classes</th></tr></thead><tbody>${areaRows}</tbody></table></section><section><h2>Browse available dosage forms</h2><ul>${formItems}</ul></section>`
      );
    }

    if (page.slug === 'contact') {
      const faqs = await prisma.faqItem.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
      const faqHtml = faqs
        .map((f) => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`)
        .join('');
      extraBlocks.push(`<section><h2>Frequently asked questions</h2>${faqHtml}</section>`);
    }

    const sectionsHtml = page.sections
      .map((s) => {
        const items = safeJsonParse(s.itemsJson, []);
        const listHtml = Array.isArray(items) && items.length
          ? `<ul>${items.map((it) => `<li>${escapeHtml(typeof it === 'string' ? it : it.label || it.title || it.name || '')}</li>`).join('')}</ul>`
          : '';
        const ctaHtml = s.ctaText && s.ctaUrl
          ? `<p><a href="${escapeHtml(s.ctaUrl)}">${escapeHtml(s.ctaText)}</a></p>`
          : '';
        return `<section><h2>${escapeHtml(s.heading)}</h2>${s.subheading ? `<p>${escapeHtml(s.subheading)}</p>` : ''}${s.body ? `<p>${escapeHtml(s.body)}</p>` : ''}${listHtml}${ctaHtml}</section>`;
      })
      .join('');

    const html = `
      <main>
        <h1>${escapeHtml(page.h1)}</h1>
        <p>${escapeHtml(page.lead)}</p>
        ${sectionsHtml}
        ${extraBlocks.join('')}
      </main>
    `.trim();

    const jsonLd = orgSchema
      ? [
          orgSchema,
          {
            '@context': 'https://schema.org',
            '@type': page.schemaType || 'WebPage',
            name: page.metaTitle,
            url: page.canonicalUrl,
            description: page.metaDescription,
          },
        ]
      : {
          '@context': 'https://schema.org',
          '@type': page.schemaType || 'WebPage',
          name: page.metaTitle,
          url: page.canonicalUrl,
          description: page.metaDescription,
        };

    return {
      title: page.metaTitle,
      description: page.metaDescription,
      canonical: page.canonicalUrl,
      jsonLd,
      semanticHtml: html,
    };
  }

  // 2. Check 20+ Country Guide routes (/pharmaceutical-supply/:slug/)
  if (normalized.startsWith('/pharmaceutical-supply/')) {
    const slug = normalized.replace('/pharmaceutical-supply/', '').replace(/\/+$/, '');
    if (slug && !slug.includes('/')) {
      const country = await prisma.countryGuide.findFirst({
        where: { slug, isActive: true },
      });
      if (country) {
        const refs = safeJsonParse(country.referencesJson, []);
        const refsHtml = refs.length
          ? `<p>Market references: ${refs
              .map(
                (r) =>
                  `<a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.label)}</a>`
              )
              .join(' / ')}</p>`
          : '';

        const html = `
          <main>
            <p>${escapeHtml(country.eyebrow)}</p>
            <h1>${escapeHtml(country.h1)}</h1>
            <p>${escapeHtml(country.intro)}</p>
            <section>
              <h2>${escapeHtml(country.supplyHeading)}</h2>
              <p>${escapeHtml(country.supplyBody)}</p>
            </section>
            <section>
              <h2>${escapeHtml(country.regulatoryHeading)}</h2>
              <p>${escapeHtml(country.regulatoryBody)}</p>
              ${refsHtml}
            </section>
            <p><a href="${escapeHtml(country.ctaUrl)}">${escapeHtml(country.ctaText)}</a></p>
          </main>
        `.trim();

        return {
          title: country.metaTitle,
          description: country.metaDescription,
          canonical: country.canonicalUrl,
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: country.metaTitle,
            url: country.canonicalUrl,
            description: country.metaDescription,
            about: {
              '@type': 'Country',
              name: country.name,
            },
          },
          semanticHtml: html,
        };
      }
    }
  }

  // 3. Check News routes (/news/ or /news/:slug/)
  if (normalized === '/news/') {
    const articles = await prisma.newsArticle.findMany({
      where: { isPublished: true },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    });
    const listHtml = articles
      .map(
        (a) =>
          `<article><h2><a href="/news/${escapeHtml(a.slug)}/">${escapeHtml(a.title)}</a></h2><p>${escapeHtml(a.excerpt)}</p></article>`
      )
      .join('');
    return {
      title: 'News & Export Updates | Zeovus Health',
      description: 'Corporate updates, market supply expansions, and regulatory documentation news from Zeovus Health.',
      canonical: `${baseUrl}/news/`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'News & Export Updates | Zeovus Health',
        url: `${baseUrl}/news/`,
      },
      semanticHtml: `<main><h1>News and export updates</h1>${listHtml}</main>`,
    };
  }

  if (normalized.startsWith('/news/')) {
    const slug = normalized.replace('/news/', '').replace(/\/+$/, '');
    if (slug && !slug.includes('/')) {
      const article = await prisma.newsArticle.findFirst({
        where: { slug, isPublished: true },
      });
      if (article) {
        const canonical = `${baseUrl}/news/${article.slug}/`;
        return {
          title: article.metaTitle || `${article.title} | Zeovus Health`,
          description: article.metaDescription || article.excerpt,
          canonical,
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: article.title,
            description: article.excerpt,
            datePublished: article.publishedAt ? article.publishedAt.toISOString() : article.createdAt.toISOString(),
            url: canonical,
          },
          semanticHtml: `<main><article><h1>${escapeHtml(article.title)}</h1><p>${escapeHtml(article.excerpt)}</p><div>${escapeHtml(article.body)}</div></article></main>`,
        };
      }
    }
  }

  return null;
}

export async function generateDynamicSitemapXml() {
  const baseUrl = config.siteBaseUrl;
  const [pages, countries, articles] = await Promise.all([
    prisma.page.findMany({ where: { isActive: true }, orderBy: { navOrder: 'asc' } }),
    prisma.countryGuide.findMany({
      where: { isActive: true },
      orderBy: [{ regionOrder: 'asc' }, { sortOrder: 'asc' }],
    }),
    prisma.newsArticle.findMany({ where: { isPublished: true }, orderBy: { publishedAt: 'desc' } }),
  ]);

  const urls = [];

  for (const p of pages) {
    urls.push({
      loc: p.canonicalUrl || `${baseUrl}${p.path}`,
      lastmod: p.updatedAt.toISOString().split('T')[0],
      priority: p.path === '/' ? '1.0' : '0.9',
    });
  }

  for (const c of countries) {
    urls.push({
      loc: c.canonicalUrl || `${baseUrl}/pharmaceutical-supply/${c.slug}/`,
      lastmod: c.updatedAt.toISOString().split('T')[0],
      priority: '0.8',
    });
  }

  for (const a of articles) {
    urls.push({
      loc: `${baseUrl}/news/${a.slug}/`,
      lastmod: a.updatedAt.toISOString().split('T')[0],
      priority: '0.6',
    });
  }

  const itemsXml = urls
    .map(
      (u) => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${itemsXml}
</urlset>
`;
}
