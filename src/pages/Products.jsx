import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApiResource } from '../hooks/useApi';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EditorialBanner from '../components/EditorialBanner';

export default function Products() {
  const [searchParams] = useSearchParams();
  const selectedArea = searchParams.get('area') || '';

  const { data: page, loading: pageLoading, error: pageError, reload: reloadPage } = useApiResource('/api/public/pages/products');
  const { data: catalog, loading: catalogLoading, error: catalogError } = useApiResource('/api/public/products');

  useDocumentMeta({
    title: page?.metaTitle,
    description: page?.metaDescription,
    canonical: page?.canonicalUrl,
  });

  const therapeuticAreas = catalog?.therapeuticAreas || [];
  const dosageForms = catalog?.dosageForms || [];

  const formsByCategory = useMemo(() => {
    const grouped = new Map();
    for (const f of dosageForms) {
      if (!grouped.has(f.category)) grouped.set(f.category, []);
      grouped.get(f.category).push(f);
    }
    return Array.from(grouped.entries()).map(([category, items]) => ({ category, items }));
  }, [dosageForms]);

  if (pageLoading || catalogLoading) {
    return <LoadingState label="Loading pharmaceutical products..." />;
  }

  if (pageError || catalogError || !page) {
    return (
      <ErrorState
        message={pageError || catalogError || 'Product portfolio is unavailable.'}
        onRetry={reloadPage}
      />
    );
  }

  const getSection = (key) => page.sections?.find((s) => s.sectionKey === key) || null;
  const areasIntro = getSection('therapeutic_areas_intro');
  const formsIntro = getSection('dosage_forms_intro');

  return (
    <div className="bg-white">
      <EditorialBanner
        isHero
        title={page.h1}
        body={page.lead}
        imageUrl={areasIntro?.imageUrl || '/assets/editorial/clinical-specialists.jpg'}
        imageAlt="Pharmaceutical specialists reviewing therapeutic formulations"
      />

      {/* 1. Therapeutic Areas Index */}
      <section className="py-16 bg-white border-b border-zeovus-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3 mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.14] text-zeovus-navy">
              {areasIntro?.heading || 'Explore therapeutic areas'}
            </h2>
            {areasIntro?.body && (
              <p className="text-base text-zeovus-slate">{areasIntro.body}</p>
            )}
          </div>

          <div className="overflow-x-auto border border-zeovus-border" tabIndex={0} role="region" aria-label="Therapeutic areas and medicine classes">
            <table className="w-full text-left border-collapse">
              <thead className="bg-zeovus-blue-deep text-white">
                <tr>
                  <th scope="col" className="px-6 py-4 font-ui text-xs font-bold uppercase tracking-wider">
                    Therapeutic area
                  </th>
                  <th scope="col" className="px-6 py-4 font-ui text-xs font-bold uppercase tracking-wider">
                    Medicine classes
                  </th>
                  <th scope="col" className="px-6 py-4 font-ui text-xs font-bold uppercase tracking-wider text-right">
                    Enquiry
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zeovus-border">
                {therapeuticAreas.map((area) => {
                  const isActive = selectedArea === area.slug;
                  return (
                    <tr
                      key={area.id}
                      className={isActive ? 'bg-zeovus-blue-light/60' : 'bg-white hover:bg-zeovus-stone'}
                    >
                      <th scope="row" className="px-6 py-4 font-ui text-sm sm:text-base font-bold text-zeovus-ink">
                        {area.name}
                      </th>
                      <td className="px-6 py-4 text-sm sm:text-base text-zeovus-slate">
                        {area.medicineClasses}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <Link
                          to={`/contact/?product=${encodeURIComponent(area.name)}`}
                          className="inline-flex items-center gap-1 font-ui text-xs font-bold uppercase tracking-wider px-3 py-1.5 border border-zeovus-blue text-zeovus-blue hover:bg-zeovus-blue hover:text-white transition-colors"
                        >
                          <span>Enquire</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 2. Browse Available Dosage Forms */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-3xl font-bold tracking-[-0.025em] leading-[1.14] text-zeovus-navy">
                {formsIntro?.heading || 'Browse available dosage forms'}
              </h2>
              {formsIntro?.body && <p className="text-base text-zeovus-slate">{formsIntro.body}</p>}
            </div>
            {formsIntro?.ctaText && formsIntro?.ctaUrl && (
              <Link
                to={formsIntro.ctaUrl}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-zeovus-blue hover:bg-zeovus-blue-dark text-white font-ui text-sm font-semibold transition-colors shrink-0"
              >
                <span>{formsIntro.ctaText}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {formsByCategory.map((group) => (
              <div key={group.category} className="border border-zeovus-border bg-zeovus-stone">
                <div className="px-6 py-3.5 bg-zeovus-blue-deep text-white font-ui text-xs font-bold uppercase tracking-wider">
                  {group.category}
                </div>
                <ul className="divide-y divide-zeovus-border bg-white">
                  {group.items.map((df) => (
                    <li key={df.id}>
                      <Link
                        to={`/contact/?product=${encodeURIComponent(df.name)}`}
                        className="w-full text-left px-6 py-3.5 text-sm font-medium text-zeovus-ink hover:bg-zeovus-blue-light/50 hover:text-zeovus-blue transition-colors flex items-center justify-between"
                      >
                        <span>{df.name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-zeovus-muted" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
