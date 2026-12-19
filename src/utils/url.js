export function getBasePath() {
  return import.meta.env.BASE_URL || '/';
}

export function assetUrl(inputPath) {
  if (!inputPath) return '';
  if (/^(https?:)?\/\//i.test(inputPath) || inputPath.startsWith('data:')) {
    return inputPath;
  }
  const base = getBasePath().replace(/\/+$/, '');
  const clean = String(inputPath).replace(/^\/+/, '');
  return `${base}/${clean}`;
}

export function resolveApiUrl(apiPath) {
  if (!apiPath) return null;
  if (import.meta.env.VITE_STATIC_MODE !== 'true') {
    return apiPath;
  }

  const base = getBasePath().replace(/\/+$/, '');
  const [rawPath] = String(apiPath).split('?');

  if (rawPath === '/api/public/bootstrap') return `${base}/static-api/bootstrap.json`;
  if (rawPath.startsWith('/api/public/pages/')) {
    const slug = rawPath.replace('/api/public/pages/', '');
    return `${base}/static-api/pages/${slug}.json`;
  }
  if (rawPath === '/api/public/countries') return `${base}/static-api/countries.json`;
  if (rawPath.startsWith('/api/public/countries/')) {
    const slug = rawPath.replace('/api/public/countries/', '');
    return `${base}/static-api/countries/${slug}.json`;
  }
  if (rawPath === '/api/public/products') return `${base}/static-api/products.json`;
  if (rawPath === '/api/public/catalogue') return `${base}/static-api/catalogue.json`;
  if (rawPath.startsWith('/api/public/catalogue/')) {
    const slug = rawPath.replace('/api/public/catalogue/', '');
    return `${base}/static-api/catalogue/${slug}.json`;
  }
  if (rawPath === '/api/public/news') return `${base}/static-api/news.json`;
  if (rawPath.startsWith('/api/public/news/')) {
    const slug = rawPath.replace('/api/public/news/', '');
    return `${base}/static-api/news/${slug}.json`;
  }
  if (rawPath === '/api/public/faqs') return `${base}/static-api/faqs.json`;

  return apiPath;
}
