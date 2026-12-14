const LANDING_KEY = 'zeovus_landing_page';
const LAST_PAGE_KEY = 'zeovus_last_content_page';

export function recordNavigationAttribution(pathname) {
  try {
    if (!pathname || pathname.startsWith('/admin')) return;
    if (!sessionStorage.getItem(LANDING_KEY)) {
      sessionStorage.setItem(LANDING_KEY, pathname);
    }
    if (pathname !== '/contact/' && pathname !== '/contact') {
      sessionStorage.setItem(LAST_PAGE_KEY, pathname);
    }
  } catch {
    // Ignore storage unavailability in restricted browsing modes
  }
}

export function getAttributionContext() {
  try {
    return {
      landingPage: sessionStorage.getItem(LANDING_KEY) || window.location.pathname || '/contact/',
      sourcePage: sessionStorage.getItem(LAST_PAGE_KEY) || window.location.pathname || '/contact/',
    };
  } catch {
    return {
      landingPage: window.location.pathname || '/contact/',
      sourcePage: window.location.pathname || '/contact/',
    };
  }
}
