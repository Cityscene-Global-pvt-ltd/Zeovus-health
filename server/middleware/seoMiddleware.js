import path from 'path';
import fs from 'fs';
import { config } from '../config/env.js';
import {
  buildRouteSeoPayload,
  escapeHtml,
  generateDynamicSitemapXml,
} from '../services/seoHtmlService.js';

const publicDir = path.join(config.rootDir, 'public');
const distDir = path.join(config.rootDir, 'dist');
const notFoundHtmlPath = path.join(publicDir, '404.html');

function getIndexHtmlTemplate() {
  const distIndex = path.join(distDir, 'index.html');
  if (fs.existsSync(distIndex)) {
    return fs.readFileSync(distIndex, 'utf-8');
  }
  const rootIndex = path.join(config.rootDir, 'index.html');
  if (fs.existsSync(rootIndex)) {
    return fs.readFileSync(rootIndex, 'utf-8');
  }
  return '<!doctype html><html lang="en"><head><meta charset="UTF-8" /><title>Zeovus Health</title></head><body><div id="root"></div></body></html>';
}

export async function seoMiddleware(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }

  // Skip API, uploads, and static asset extensions
  if (
    req.path.startsWith('/api') ||
    req.path.startsWith('/uploads') ||
    req.path.startsWith('/assets') ||
    /\.(js|css|png|jpg|jpeg|webp|svg|ico|woff2?|ttf|map|json)$/i.test(req.path)
  ) {
    return next();
  }

  if (req.path === '/robots.txt') {
    const robotsPath = path.join(publicDir, 'robots.txt');
    if (fs.existsSync(robotsPath)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.status(200).sendFile(robotsPath);
    }
  }

  if (req.path === '/sitemap.xml') {
    try {
      const xml = await generateDynamicSitemapXml();
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.status(200).send(xml);
    } catch (err) {
      return next(err);
    }
  }

  // Admin panel SPA routes (served at 200 without indexing)
  if (req.path === '/admin' || req.path.startsWith('/admin/')) {
    const template = getIndexHtmlTemplate().replace(
      '</head>',
      '  <meta name="robots" content="noindex, nofollow" />\n  </head>'
    );
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    return res.status(200).send(template);
  }

  try {
    const seoPayload = await buildRouteSeoPayload(req.path);

    if (seoPayload) {
      // Enforce canonical trailing slash on public routes matching the manuscript
      if (req.path !== '/' && !req.path.endsWith('/')) {
        const queryStr = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
        return res.redirect(301, `${req.path}/${queryStr}`);
      }

      let html = getIndexHtmlTemplate();
      html = html.replace(/<title>.*?<\/title>/is, `<title>${escapeHtml(seoPayload.title)}</title>`);

      if (/<meta\s+name="description"/i.test(html)) {
        html = html.replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
          `<meta name="description" content="${escapeHtml(seoPayload.description)}" />`
        );
      } else {
        html = html.replace(
          '</head>',
          `  <meta name="description" content="${escapeHtml(seoPayload.description)}" />\n  </head>`
        );
      }

      const jsonLdScript = `<script type="application/ld+json">\n${JSON.stringify(seoPayload.jsonLd, null, 2)}\n  </script>`;
      const headInject = `  <link rel="canonical" href="${escapeHtml(seoPayload.canonical)}" />\n  ${jsonLdScript}\n  </head>`;
      html = html.replace('</head>', headInject);

      // Inject semantic HTML inside <div id="root"></div> for crawlers; React mounts cleanly on client
      html = html.replace('<div id="root"></div>', `<div id="root">${seoPayload.semanticHtml}</div>`);

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(html);
    }

    // Real HTTP 404 for unknown URLs
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (fs.existsSync(notFoundHtmlPath)) {
      return res.status(404).sendFile(notFoundHtmlPath);
    }
    return res.status(404).send('<!doctype html><html><body><h1>404 Not Found</h1></body></html>');
  } catch (err) {
    return next(err);
  }
}
