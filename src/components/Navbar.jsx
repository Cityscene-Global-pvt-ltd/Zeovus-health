import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Globe, ArrowUpRight, ChevronRight, ChevronDown, Check } from 'lucide-react';
import { assetUrl } from '../utils/url';

const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'es', label: 'Español', short: 'ES' },
  { code: 'ru', label: 'Русский', short: 'RU' },
  { code: 'ar', label: 'العربية', short: 'AR' },
  { code: 'pt', label: 'Português', short: 'PT' },
];

function getSavedLang() {
  if (typeof document === 'undefined') return 'en';
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/en\/([a-z-]+)/i);
  if (match?.[1] && LANGUAGES.some((l) => l.code === match[1])) {
    return match[1];
  }
  return 'en';
}

export default function Navbar({ bootstrap }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openBriefSlug, setOpenBriefSlug] = useState(null);
  const [langOpen, setLangOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState(() => getSavedLang());
  const headerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const navigation = bootstrap?.navigation || [];
  const settings = bootstrap?.settings || {};
  const featuredAreas = bootstrap?.featuredAreas || [];

  const logoUrl = assetUrl(settings?.logo_url || '/assets/zeovus-health-logo.png');
  const companyName = settings?.company_name || 'Zeovus Health';
  const parentName = settings?.parent_organization_name || 'Zeovus Group';
  const parentUrl = settings?.parent_organization_url || 'https://www.zeovus.com/businesses';

  useEffect(() => {
    setMenuOpen(false);
    setOpenBriefSlug(null);
    setLangOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setOpenBriefSlug(null);
        setLangOpen(false);
      }
    };
    const onPointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenBriefSlug(null);
        setLangOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || currentLang === 'en') return;
    if (document.getElementById('google-translate-script')) return;
    window.googleTranslateElementInit = () => {
      if (!window.google?.translate?.TranslateElement) return;
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: LANGUAGES.map((l) => l.code).join(','),
          autoDisplay: false,
        },
        'google_translate_element'
      );
    };
    const script = document.createElement('script');
    script.id = 'google-translate-script';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);
  }, [currentLang]);

  const handleLanguageChange = (langCode) => {
    setLangOpen(false);
    setCurrentLang(langCode);
    if (typeof document === 'undefined') return;

    if (langCode === 'en') {
      document.cookie = 'googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      document.cookie = `googtrans=; domain=${window.location.hostname}; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      window.location.reload();
      return;
    }

    document.cookie = `googtrans=/en/${langCode}; path=/`;
    const combo = document.querySelector('select.goog-te-combo');
    if (combo) {
      combo.value = langCode;
      combo.dispatchEvent(new Event('change'));
    } else if (!document.getElementById('google-translate-script')) {
      window.googleTranslateElementInit = () => {
        if (!window.google?.translate?.TranslateElement) return;
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            includedLanguages: LANGUAGES.map((l) => l.code).join(','),
            autoDisplay: false,
          },
          'google_translate_element'
        );
        setTimeout(() => {
          const el = document.querySelector('select.goog-te-combo');
          if (el) {
            el.value = langCode;
            el.dispatchEvent(new Event('change'));
          }
        }, 350);
      };
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    }
  };

  const activeLanguage = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  const isCurrent = (itemPath) => {
    if (itemPath === '/') return location.pathname === '/';
    return location.pathname === itemPath || location.pathname === itemPath.replace(/\/$/, '');
  };

  const activeBriefItem = navigation.find((n) => n.slug === openBriefSlug) || null;

  const getQuickLinks = (item) => {
    if (!item) return [];
    if (item.slug === 'about') {
      return [
        { label: 'Our Global Outlook (20 Countries)', to: '/about/#global-outlook' },
        ...(item.sections || [])
          .filter((s) => s.sectionKey !== 'global_outlook')
          .map((s) => ({ label: s.heading, to: '/about/' })),
      ];
    }
    if (item.slug === 'products') {
      return [
        ...featuredAreas.map((a) => ({ label: a.name, to: `/products/?area=${a.slug}` })),
        { label: 'Browse all therapeutic areas', to: '/products/' },
      ];
    }
    if (item.slug === 'capabilities') {
      return (item.sections || []).map((s) => ({ label: s.heading, to: '/capabilities/' }));
    }
    if (item.slug === 'contact') {
      return [
        { label: 'Send an export enquiry', to: '/contact/#enquiry-form' },
        { label: 'Frequently asked questions', to: '/contact/#faq-section' },
        { label: settings?.contact_email || 'info@zeovushealth.com', href: `mailto:${settings?.contact_email || 'info@zeovushealth.com'}` },
      ];
    }
    return [];
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-40 bg-white border-b border-zeovus-border/80">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-20 flex items-center justify-between gap-8">
          {/* Left: Logo + 5 Main Nav Items (AbbVie brief-first dropdown behavior) */}
          <div className="flex items-center gap-10 lg:gap-12">
            <Link
              to="/"
              className="flex items-center shrink-0 py-1 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-zeovus-blue/35 focus-visible:ring-offset-4"
              aria-label={`${companyName} Home`}
            >
              <img
                src={logoUrl}
                alt={companyName}
                width="140"
                height="64"
                className="h-10 sm:h-11 w-auto object-contain"
              />
            </Link>

            <nav aria-label="Primary" className="hidden md:block">
              <ul className="flex items-center gap-6 lg:gap-8">
                {navigation.map((item) => {
                  const active = isCurrent(item.path);
                  const isBriefOpen = openBriefSlug === item.slug;

                  if (item.slug === 'home') {
                    return (
                      <li key={item.slug}>
                        <Link
                          to={item.path}
                          aria-current={active ? 'page' : undefined}
                          className={`py-2 text-[15px] font-medium tracking-tight transition-colors border-b-2 ${
                            active
                              ? 'text-zeovus-blue border-zeovus-blue font-semibold'
                              : 'text-zeovus-navy border-transparent hover:text-zeovus-blue'
                          }`}
                        >
                          {item.navLabel}
                        </Link>
                      </li>
                    );
                  }

                  return (
                    <li key={item.slug}>
                      <button
                        type="button"
                        aria-expanded={isBriefOpen}
                        aria-controls="nav-brief-panel"
                        onClick={() => {
                          if (isBriefOpen) {
                            setOpenBriefSlug(null);
                            navigate(item.path);
                          } else {
                            setOpenBriefSlug(item.slug);
                          }
                        }}
                        className={`inline-flex items-center gap-1 py-2 text-[15px] font-medium tracking-tight transition-colors border-b-2 ${
                          active || isBriefOpen
                            ? 'text-zeovus-blue border-zeovus-blue font-semibold'
                            : 'text-zeovus-navy border-transparent hover:text-zeovus-blue'
                        }`}
                      >
                        <span>{item.navLabel}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${isBriefOpen ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* Right: Language switcher + Parent organization link (matched to primary nav typography) */}
          <div className="hidden lg:flex items-center gap-6 text-[15px] font-medium tracking-tight text-zeovus-navy">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setOpenBriefSlug(null);
                  setLangOpen((prev) => !prev);
                }}
                aria-expanded={langOpen}
                aria-haspopup="listbox"
                aria-label="Select website language"
                className="inline-flex items-center gap-1.5 hover:text-zeovus-blue transition-colors py-1.5 notranslate"
              >
                <Globe className="w-4 h-4 text-zeovus-blue shrink-0" aria-hidden="true" />
                <span>{activeLanguage.label}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-zeovus-slate transition-transform ${langOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {langOpen && (
                <div
                  role="listbox"
                  aria-label="Available languages"
                  className="absolute right-0 top-full mt-2 w-44 bg-white border border-zeovus-border shadow-[0_14px_32px_rgba(7,29,73,0.12)] py-1.5 z-50 notranslate"
                >
                  {LANGUAGES.map((lang) => {
                    const selected = lang.code === currentLang;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => handleLanguageChange(lang.code)}
                        className={`w-full px-4 py-2 text-left text-xs font-medium normal-case tracking-normal flex items-center justify-between transition-colors ${
                          selected
                            ? 'bg-zeovus-blue-light text-zeovus-blue font-semibold'
                            : 'text-zeovus-navy hover:bg-zeovus-surface'
                        }`}
                      >
                        <span>{lang.label}</span>
                        {selected && <Check className="w-3.5 h-3.5 text-zeovus-blue" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <a
              href={parentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-zeovus-slate hover:text-zeovus-blue transition-colors"
            >
              <span>{parentName}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md border border-zeovus-border text-zeovus-navy hover:bg-zeovus-surface"
          >
            {menuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* AbbVie-style Brief Mega-Panel under Navbar */}
      {activeBriefItem && (
        <div
          id="nav-brief-panel"
          className="hidden md:block absolute inset-x-0 top-full bg-white border-b border-zeovus-border shadow-[0_18px_36px_rgba(7,29,73,0.10)] z-50"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
            <div className="grid grid-cols-12 gap-10 items-start">
              <div className="col-span-5 space-y-3 pr-6 border-r border-zeovus-border">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zeovus-brown">
                  {activeBriefItem.navLabel}
                </p>
                <h2 className="text-2xl font-bold tracking-[-0.02em] text-zeovus-navy leading-snug">
                  {activeBriefItem.h1}
                </h2>
                <p className="text-sm text-zeovus-slate leading-relaxed line-clamp-3">
                  {activeBriefItem.lead}
                </p>
                <div className="pt-2">
                  <Link
                    to={activeBriefItem.path}
                    onClick={() => setOpenBriefSlug(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-zeovus-blue-mid hover:text-zeovus-blue-dark"
                  >
                    <span>Explore {activeBriefItem.navLabel}</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="col-span-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zeovus-muted mb-4">
                  In this section
                </p>
                <ul className="grid grid-cols-2 gap-x-8 gap-y-3">
                  {getQuickLinks(activeBriefItem).map((lnk, idx) => (
                    <li key={idx}>
                      {lnk.href ? (
                        <a
                          href={lnk.href}
                          className="text-sm font-medium text-zeovus-navy hover:text-zeovus-blue transition-colors"
                        >
                          {lnk.label}
                        </a>
                      ) : (
                        <Link
                          to={lnk.to}
                          onClick={() => setOpenBriefSlug(null)}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-zeovus-navy hover:text-zeovus-blue transition-colors"
                        >
                          <span>{lnk.label}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-zeovus-blue-mid" aria-hidden="true" />
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => setOpenBriefSlug(null)}
                  aria-label="Close navigation brief"
                  className="p-2 text-zeovus-muted hover:text-zeovus-navy"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Google Translate mount container */}
      <div id="google_translate_element" className="hidden" aria-hidden="true" />

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile primary"
          className="md:hidden border-t border-zeovus-border bg-white px-4 py-4 space-y-4"
        >
          <ul className="space-y-1">
            {navigation.map((item) => {
              const active = isCurrent(item.path);
              return (
                <li key={item.slug || item.path}>
                  <Link
                    to={item.path}
                    aria-current={active ? 'page' : undefined}
                    className={`block px-3.5 py-3 text-base font-medium rounded-lg ${
                      active
                        ? 'bg-zeovus-blue-light text-zeovus-blue font-semibold'
                        : 'text-zeovus-navy hover:bg-zeovus-surface'
                    }`}
                  >
                    {item.navLabel}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="pt-3 border-t border-zeovus-border notranslate">
            <label
              htmlFor="mobile-language-select"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-zeovus-muted mb-2"
            >
              <Globe className="w-3.5 h-3.5 text-zeovus-blue" aria-hidden="true" />
              <span>Language</span>
            </label>
            <select
              id="mobile-language-select"
              value={currentLang}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[44px] bg-zeovus-stone border border-zeovus-border text-sm font-medium text-zeovus-navy"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </nav>
      )}
    </header>
  );
}
