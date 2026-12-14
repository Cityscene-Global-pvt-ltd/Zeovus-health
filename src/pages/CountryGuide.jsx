import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ExternalLink, ChevronRight, FileText } from 'lucide-react';
import { useApiResource } from '../hooks/useApi';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import NotFound from './NotFound';
import { assetUrl } from '../utils/url';

export default function CountryGuide() {
  const { slug } = useParams();
  const { data: country, loading, error, notFound, reload } = useApiResource(
    slug ? `/api/public/countries/${encodeURIComponent(slug)}` : null
  );

  useDocumentMeta({
    title: country?.metaTitle,
    description: country?.metaDescription,
    canonical: country?.canonicalUrl,
  });

  if (loading) {
    return <LoadingState label="Loading country pharmaceutical guide..." />;
  }

  if (notFound) {
    return <NotFound />;
  }

  if (error || !country) {
    return <ErrorState message={error || 'Country guide is unavailable.'} onRetry={reload} />;
  }

  const references = Array.isArray(country.references) ? country.references : [];

  return (
    <div className="bg-white">
      {/* Header Band in AbbVie Inset Rounded Navy */}
      <div className="bg-white px-3 sm:px-6 lg:px-8 pt-2">
        <section className="max-w-7xl mx-auto rounded-tl-[28px] sm:rounded-tl-[40px] bg-zeovus-navy text-white overflow-hidden">
          <div className="max-w-5xl mx-auto px-6 sm:px-10 py-14 sm:py-16">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-ui text-slate-300">
              <li>
                <Link to="/about/" className="hover:text-white underline-offset-4 hover:underline">
                  About Us
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </li>
              <li>
                <Link to="/about/#global-outlook" className="hover:text-white underline-offset-4 hover:underline">
                  Our Global Outlook ({country.region})
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </li>
              <li aria-current="page" className="text-white font-semibold">
                {country.name}
              </li>
            </ol>
          </nav>

          <div className="flex items-center gap-3.5 mb-5">
            <img
              src={assetUrl(country.flagImage)}
              alt=""
              width="42"
              height="30"
              className="w-10 h-7 object-cover border border-white/25 shrink-0"
            />
            <span className="text-sm font-semibold text-sky-300">{country.name}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] leading-[1.12] text-white mb-5">
            {country.h1}
          </h1>

          <p className="text-lg text-slate-100 leading-relaxed max-w-3xl">
            {country.intro}
          </p>
        </div>
        </section>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-12">
        {/* Commercial & Pack Section */}
        <section className="space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-zeovus-navy">
            {country.supplyHeading}
          </h2>
          <p className="text-base sm:text-lg text-zeovus-slate leading-relaxed">
            {country.supplyBody}
          </p>
        </section>

        {/* Local Regulatory Section + Official Source Links */}
        <section className="bg-zeovus-surface rounded-tl-2xl border border-zeovus-border p-6 sm:p-8 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-zeovus-navy">
            {country.regulatoryHeading}
          </h2>
          <p className="text-base sm:text-lg text-zeovus-slate leading-relaxed">
            {country.regulatoryBody}
          </p>

          {references.length > 0 && (
            <div className="pt-4 border-t border-zeovus-border">
              <p className="font-ui text-xs font-bold uppercase tracking-widest text-zeovus-brown mb-2.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Market references</span>
              </p>
              <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                {references.map((ref, idx) => (
                  <li key={idx}>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-ui font-semibold text-zeovus-blue hover:underline"
                    >
                      <span>{ref.label}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Market CTA */}
        <section className="bg-zeovus-blue rounded-tl-2xl text-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-[-0.02em]">
              Discuss {country.name} supply or registration documentation
            </h2>
            <p className="text-sm text-sky-100">
              Share your target molecules, pack counts, or tender schedule for a line-by-line export quotation.
            </p>
          </div>
          <Link
            to={`${country.ctaUrl || '/contact/'}?country=${encodeURIComponent(country.name)}`}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-zeovus-blue-dark hover:bg-zeovus-blue-light font-ui text-sm font-bold transition-colors shrink-0"
          >
            <span>{country.ctaText}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
