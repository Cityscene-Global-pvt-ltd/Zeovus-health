import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const staticApiDir = path.join(rootDir, 'public/static-api');
const siteBaseUrl = (process.env.SITE_BASE_URL || 'https://cityscene-global-pvt-ltd.github.io/Zeovus-health').replace(/\/+$/, '');
const basePath = (process.env.VITE_BASE_PATH || '/Zeovus-health/').replace(/\/+$/, '');

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(staticApiDir, relPath), 'utf-8')).data;
}

function writeRouteHtml(template, routeRelPath, { title, description, canonical, jsonLd, semanticHtml }) {
  let html = template;
  html = html.replace(/<title>.*?<\/title>/is, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  const headInject = `  <link rel="canonical" href="${escapeHtml(canonical)}" />\n  <script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n  </script>\n  </head>`;
  html = html.replace('</head>', headInject);
  html = html.replace('<div id="root"></div>', `<div id="root">${semanticHtml}</div>`);

  const targetDir = routeRelPath ? path.join(distDir, routeRelPath) : distDir;
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html);
}

function main() {
  const baseTemplate = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
  const bootstrap = readJson('bootstrap.json');
  const countries = readJson('countries.json');
  const productsPayload = readJson('products.json');
  const news = readJson('news.json');
  const faqs = readJson('faqs.json');

  const settings = bootstrap.settings || {};
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteBaseUrl}/#organization`,
    name: settings.company_name || 'Zeovus Health',
    url: `${siteBaseUrl}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${siteBaseUrl}/assets/zeovus-health-logo.png`,
    },
    email: settings.contact_email || 'info@zeovushealth.com',
    parentOrganization: {
      '@type': 'Organization',
      name: settings.parent_organization_name || 'Zeovus Group',
      url: settings.parent_organization_url || 'https://www.zeovus.com/businesses',
    },
  };

  const sitemapUrls = [];

  for (const slug of ['home', 'about', 'capabilities', 'products', 'contact']) {
    const page = readJson(`pages/${slug}.json`);
    const relRoute = slug === 'home' ? '' : slug;
    const canonical = `${siteBaseUrl}/${relRoute ? `${relRoute}/` : ''}`;
    sitemapUrls.push({ loc: canonical, priority: slug === 'home' ? '1.0' : '0.9' });

    let extraHtml = '';
    if (slug === 'about') {
      const linksHtml = countries
        .map(
          (c) =>
            `<li><a href="${basePath}/pharmaceutical-supply/${escapeHtml(c.slug)}/"><img src="${basePath}${escapeHtml(c.flagImage)}" alt="" width="24" height="16" /> <span>${escapeHtml(c.name)}</span></a></li>`
        )
        .join('');
      extraHtml = `<section><h2>Our Global Outlook</h2><ul>${linksHtml}</ul></section>`;
    }
    if (slug === 'products') {
      const areaRows = (productsPayload.therapeuticAreas || [])
        .map((a) => `<tr><td>${escapeHtml(a.name)}</td><td>${escapeHtml(a.medicineClasses)}</td></tr>`)
        .join('');
      extraHtml = `<section><h2>Explore therapeutic areas</h2><table><tbody>${areaRows}</tbody></table></section>`;
    }
    if (slug === 'contact') {
      extraHtml = `<section><h2>Frequently asked questions</h2>${faqs
        .map((f) => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`)
        .join('')}</section>`;
    }

    const sectionsHtml = (page.sections || [])
      .map((s) => `<section><h2>${escapeHtml(s.heading)}</h2>${s.body ? `<p>${escapeHtml(s.body)}</p>` : ''}</section>`)
      .join('');

    writeRouteHtml(baseTemplate, relRoute, {
      title: page.metaTitle,
      description: page.metaDescription,
      canonical,
      jsonLd: slug === 'home' ? [orgSchema, { '@context': 'https://schema.org', '@type': 'WebPage', name: page.metaTitle, url: canonical }] : { '@context': 'https://schema.org', '@type': page.schemaType || 'WebPage', name: page.metaTitle, url: canonical },
      semanticHtml: `<main><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.lead)}</p>${sectionsHtml}${extraHtml}</main>`,
    });
  }

  for (const c of countries) {
    const relRoute = `pharmaceutical-supply/${c.slug}`;
    const canonical = `${siteBaseUrl}/${relRoute}/`;
    sitemapUrls.push({ loc: canonical, priority: '0.8' });

    const refsHtml = (c.references || [])
      .map((r) => `<a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.label)}</a>`)
      .join(' / ');

    writeRouteHtml(baseTemplate, relRoute, {
      title: c.metaTitle,
      description: c.metaDescription,
      canonical,
      jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: c.metaTitle, url: canonical },
      semanticHtml: `<main><h1>${escapeHtml(c.h1)}</h1><p>${escapeHtml(c.intro)}</p><section><h2>${escapeHtml(c.supplyHeading)}</h2><p>${escapeHtml(c.supplyBody)}</p></section><section><h2>${escapeHtml(c.regulatoryHeading)}</h2><p>${escapeHtml(c.regulatoryBody)}</p><p>Market references: ${refsHtml}</p></section></main>`,
    });
  }

  // News index & detail routes
  const newsCanonical = `${siteBaseUrl}/news/`;
  sitemapUrls.push({ loc: newsCanonical, priority: '0.6' });
  writeRouteHtml(baseTemplate, 'news', {
    title: 'News & Export Updates | Zeovus Health',
    description: 'Corporate updates and regulatory readiness news from Zeovus Health.',
    canonical: newsCanonical,
    jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'News & Export Updates | Zeovus Health', url: newsCanonical },
    semanticHtml: `<main><h1>News and export updates</h1>${news.map((n) => `<article><h2>${escapeHtml(n.title)}</h2><p>${escapeHtml(n.excerpt)}</p></article>`).join('')}</main>`,
  });

  for (const n of news) {
    const relRoute = `news/${n.slug}`;
    const canonical = `${siteBaseUrl}/${relRoute}/`;
    sitemapUrls.push({ loc: canonical, priority: '0.6' });
    writeRouteHtml(baseTemplate, relRoute, {
      title: n.metaTitle || `${n.title} | Zeovus Health`,
      description: n.metaDescription || n.excerpt,
      canonical,
      jsonLd: { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: n.title, url: canonical },
      semanticHtml: `<main><article><h1>${escapeHtml(n.title)}</h1><p>${escapeHtml(n.excerpt)}</p><p>${escapeHtml(n.body)}</p></article></main>`,
    });
  }

  const catalogueItems = readJson('catalogue.json');

  // Product detail routes (252 Draft formulations from Excel catalogue)
  for (const item of catalogueItems) {
    const detail = readJson(`catalogue/${item.slug}.json`);
    const relRoute = `products/${item.slug}`;
    const canonical = `${siteBaseUrl}/${relRoute}/`;
    sitemapUrls.push({ loc: canonical, priority: '0.7' });
    writeRouteHtml(baseTemplate, relRoute, {
      title: `${detail.name} | Zeovus Health`,
      description: (detail.description || '').slice(0, 155),
      canonical,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: detail.name,
        sku: detail.productId,
        category: detail.therapeuticCategory || detail.dosageForm,
        description: (detail.description || '').slice(0, 200),
        url: canonical,
      },
      semanticHtml: `<main><h1>${escapeHtml(detail.name)}</h1><p>${escapeHtml(detail.genericNameAndForm)}</p><p>${escapeHtml(detail.description)}</p></main>`,
    });
  }

  // GitHub Pages SPA fallback + .nojekyll + sitemap
  fs.copyFileSync(path.join(distDir, 'index.html'), path.join(distDir, '404.html'));
  fs.writeFileSync(path.join(distDir, '.nojekyll'), '');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
    .map((u) => `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>\n    <priority>${u.priority}</priority>\n  </url>`)
    .join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml);

  console.log(`Prerendered ${sitemapUrls.length} static routes + 404.html + sitemap.xml into dist/`);
}

main();
