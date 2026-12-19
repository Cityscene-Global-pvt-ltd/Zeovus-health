import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { useApiResource } from '../hooks/useApi';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EditorialBanner from '../components/EditorialBanner';
import { assetUrl } from '../utils/url';

export default function About() {
  const { data: page, loading: pageLoading, error: pageError, reload: reloadPage } = useApiResource('/api/public/pages/about');
  const { data: countries, loading: countriesLoading, error: countriesError } = useApiResource('/api/public/countries');

  useDocumentMeta({
    title: page?.metaTitle,
    description: page?.metaDescription,
    canonical: page?.canonicalUrl,
  });

  const groupedCountries = useMemo(() => {
    if (!Array.isArray(countries)) return [];
    const map = new Map();
    for (const c of countries) {
      if (!map.has(c.region)) map.set(c.region, []);
      map.get(c.region).push(c);
    }
    return Array.from(map.entries()).map(([region, items]) => ({ region, items }));
  }, [countries]);

  if (pageLoading || countriesLoading) {
    return <LoadingState label="Loading About Zeovus Health..." />;
  }

  if (pageError || countriesError || !page) {
    return (
      <ErrorState
        message={pageError || countriesError || 'About page content is unavailable.'}
        onRetry={reloadPage}
      />
    );
  }

  const getSection = (key) => page.sections?.find((s) => s.sectionKey === key) || null;
  const portfolioSec = getSection('portfolio_focus');
  const supplySec = getSection('supply_fit');
  const groupSec = getSection('zeovus_group');
  const outlookSec = getSection('global_outlook');

  return (
    <div className="bg-white">
      {/* Page Hero */}
      <EditorialBanner
        isHero
        eyebrow="About Us"
        title={page.h1}
        body={page.lead}
        imageUrl={groupSec?.imageUrl || '/assets/editorial/leadership-team.jpg'}
        imageAlt="Zeovus Health leadership and export operations team"
      />

      {/* Corporate Overview Sections (AbbVie-style structured editorial grid) */}
      <section className="py-16 sm:py-20 bg-white border-b border-zeovus-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {portfolioSec && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-4">
                <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.14] text-zeovus-navy">
                  {portfolioSec.heading}
                </h2>
                <p className="text-base sm:text-lg text-zeovus-slate leading-relaxed">
                  {portfolioSec.body}
                </p>
                <div className="pt-2">
                  <Link
                    to="/products/"
                    className="inline-flex items-center gap-2 font-ui text-sm font-bold text-zeovus-blue hover:underline"
                  >
                    <span>Browse therapeutic areas and dosage forms</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
              {portfolioSec.imageUrl && (
                <div className="lg:col-span-6">
                  <img
                    src={assetUrl(portfolioSec.imageUrl)}
                    alt="Commercial pharmaceutical packaging lines"
                    loading="lazy"
                    className="w-full aspect-[16/10] object-cover rounded-tl-3xl border border-zeovus-border"
                  />
                </div>
              )}
            </div>
          )}

          {supplySec && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-8 border-t border-zeovus-border">
              {supplySec.imageUrl && (
                <div className="lg:col-span-6 order-2 lg:order-1">
                  <img
                    src={assetUrl(supplySec.imageUrl)}
                    alt="International distributor partnership planning"
                    loading="lazy"
                    className="w-full aspect-[16/10] object-cover rounded-tl-3xl border border-zeovus-border"
                  />
                </div>
              )}
              <div className="lg:col-span-6 order-1 lg:order-2 space-y-4">
                <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.14] text-zeovus-navy">
                  {supplySec.heading}
                </h2>
                <p className="text-base sm:text-lg text-zeovus-slate leading-relaxed">
                  {supplySec.body}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Part of the Zeovus Group */}
      {groupSec && (
        <section className="py-14 bg-zeovus-surface border-b border-zeovus-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <h2 className="text-3xl font-bold tracking-[-0.025em] leading-[1.15] text-zeovus-navy">
                {groupSec.heading}
              </h2>
              <p className="text-base sm:text-lg text-zeovus-slate leading-relaxed">
                {groupSec.body}
              </p>
            </div>
            <div className="flex flex-col items-start md:items-end gap-4 shrink-0">
              <img
                src={assetUrl('/assets/zeovus-group-logo.png')}
                alt="Zeovus Group"
                width="180"
                height="46"
                className="h-11 sm:h-12 w-auto object-contain notranslate"
              />
              {groupSec.ctaText && groupSec.ctaUrl && (
                <a
                  href={groupSec.ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-zeovus-brown hover:bg-zeovus-brown-dark text-white font-ui text-sm font-semibold transition-colors"
                >
                  <span>{groupSec.ctaText}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Our Global Outlook: 4 Geography Groups, 20 Flags + Visible Names as Single Accessible Links */}
      {outlookSec && (
        <section id="global-outlook" aria-labelledby="global-outlook-heading" className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-3 mb-10">
              <h2
                id="global-outlook-heading"
                className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.14] text-zeovus-navy"
              >
                {outlookSec.heading}
              </h2>
              {outlookSec.subheading && (
                <p className="text-lg font-medium text-zeovus-ink">
                  {outlookSec.subheading}
                </p>
              )}
              {outlookSec.body && (
                <p className="text-base text-zeovus-slate leading-relaxed">
                  {outlookSec.body}
                </p>
              )}
            </div>

            <div className="space-y-8">
              {groupedCountries.map((group) => (
                <div key={group.region} className="rounded-tl-2xl overflow-hidden border border-zeovus-border bg-zeovus-stone">
                  <div className="px-6 py-3.5 bg-zeovus-navy text-white flex items-center justify-between">
                    <h3 className="font-ui text-sm font-bold uppercase tracking-widest">
                      {group.region}
                    </h3>
                    <span className="font-ui text-xs text-slate-300">
                      {group.items.length} {group.items.length === 1 ? 'market' : 'markets'}
                    </span>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:gap-px bg-zeovus-border">
                    {group.items.map((country) => (
                      <li key={country.id} className="bg-white">
                        {/* Single keyboard-accessible HTML link wrapping flag (alt="") + visible country name */}
                        <Link
                          to={`/pharmaceutical-supply/${country.slug}/`}
                          className="group flex items-center justify-between gap-3 px-6 py-4 min-h-[56px] hover:bg-zeovus-blue-light/60 transition-colors"
                        >
                          <span className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={assetUrl(country.flagImage)}
                              alt=""
                              width="28"
                              height="20"
                              loading="lazy"
                              className="w-7 h-5 object-cover border border-slate-200 shrink-0"
                            />
                            <span className="font-ui text-sm sm:text-base font-semibold text-zeovus-ink group-hover:text-zeovus-blue transition-colors truncate">
                              {country.name}
                            </span>
                          </span>
                          <ArrowRight
                            className="w-4 h-4 text-zeovus-muted group-hover:text-zeovus-blue group-hover:translate-x-0.5 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
