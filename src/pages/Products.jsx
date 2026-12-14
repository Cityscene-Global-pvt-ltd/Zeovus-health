import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ArrowRight, X } from 'lucide-react';
import { useApiResource } from '../hooks/useApi';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EditorialBanner from '../components/EditorialBanner';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedArea, setSelectedArea] = useState(searchParams.get('area') || '');
  const [selectedDosage, setSelectedDosage] = useState(searchParams.get('dosage') || '');

  const { data: page, loading: pageLoading, error: pageError, reload: reloadPage } = useApiResource('/api/public/pages/products');
  const { data: catalog, loading: catalogLoading, error: catalogError } = useApiResource('/api/public/products');

  useDocumentMeta({
    title: page?.metaTitle,
    description: page?.metaDescription,
    canonical: page?.canonicalUrl,
  });

  useEffect(() => {
    const areaParam = searchParams.get('area') || '';
    const dosageParam = searchParams.get('dosage') || '';
    const qParam = searchParams.get('q') || '';
    setSelectedArea(areaParam);
    setSelectedDosage(dosageParam);
    setQuery(qParam);
  }, [searchParams]);

  const therapeuticAreas = catalog?.therapeuticAreas || [];
  const dosageForms = catalog?.dosageForms || [];
  const products = catalog?.products || [];

  const formsByCategory = useMemo(() => {
    const grouped = new Map();
    for (const f of dosageForms) {
      if (!grouped.has(f.category)) grouped.set(f.category, []);
      grouped.get(f.category).push(f);
    }
    return Array.from(grouped.entries()).map(([category, items]) => ({ category, items }));
  }, [dosageForms]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedArea && p.therapeuticArea?.slug !== selectedArea) return false;
      if (selectedDosage && p.dosageForm.toLowerCase() !== selectedDosage.toLowerCase()) return false;
      if (!q) return true;
      return (
        p.genericName.toLowerCase().includes(q) ||
        p.strength.toLowerCase().includes(q) ||
        p.dosageForm.toLowerCase().includes(q) ||
        (p.therapeuticArea?.name || '').toLowerCase().includes(q)
      );
    });
  }, [products, selectedArea, selectedDosage, query]);

  const updateFilter = (nextArea, nextDosage, nextQuery) => {
    const params = new URLSearchParams();
    if (nextArea) params.set('area', nextArea);
    if (nextDosage) params.set('dosage', nextDosage);
    if (nextQuery) params.set('q', nextQuery);
    setSearchParams(params);
  };

  if (pageLoading || catalogLoading) {
    return <LoadingState label="Loading pharmaceutical products..." />;
  }

  if (pageError || catalogError || !page) {
    return (
      <ErrorState
        message={pageError || catalogError || 'Product catalogue is unavailable.'}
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
        eyebrow="Products"
        title={page.h1}
        body={page.lead}
        imageUrl={areasIntro?.imageUrl || '/assets/editorial/clinical-specialists.jpg'}
        imageAlt="Pharmaceutical specialists reviewing therapeutic formulations"
      />

      {/* 1. Therapeutic Areas Table */}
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
                    Filter catalogue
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
                        <button
                          type="button"
                          onClick={() => updateFilter(isActive ? '' : area.slug, selectedDosage, query)}
                          className={`font-ui text-xs font-bold uppercase tracking-wider px-3 py-1.5 border transition-colors ${
                            isActive
                              ? 'bg-zeovus-blue text-white border-zeovus-blue'
                              : 'bg-white text-zeovus-blue border-zeovus-blue hover:bg-zeovus-blue-light'
                          }`}
                        >
                          {isActive ? 'Selected' : 'Filter'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 2. Representative Finished Formulations Catalogue (DB-driven, editable in Admin) */}
      <section className="py-16 bg-zeovus-stone border-b border-zeovus-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="text-3xl font-bold tracking-[-0.025em] leading-[1.14] text-zeovus-navy">
                Finished Formulations &amp; Commercial Packs
              </h2>
            </div>

            <search className="w-full lg:w-auto">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateFilter(selectedArea, selectedDosage, query);
                }}
                className="flex flex-wrap items-center gap-3"
              >
                <div className="relative flex-1 sm:w-72">
                  <label htmlFor="product-search-input" className="sr-only">
                    Search generic name, strength, or dosage form
                  </label>
                  <Search className="w-4 h-4 text-zeovus-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="product-search-input"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search molecule or dosage form..."
                    className="w-full pl-10 pr-4 py-2.5 min-h-[44px] bg-white border border-zeovus-border text-sm text-zeovus-ink"
                  />
                </div>

                <div>
                  <label htmlFor="dosage-filter" className="sr-only">
                    Filter by dosage form
                  </label>
                  <select
                    id="dosage-filter"
                    value={selectedDosage}
                    onChange={(e) => updateFilter(selectedArea, e.target.value, query)}
                    className="px-3.5 py-2.5 min-h-[44px] bg-white border border-zeovus-border text-sm text-zeovus-ink"
                  >
                    <option value="">All dosage forms</option>
                    {dosageForms.map((df) => (
                      <option key={df.id} value={df.name}>
                        {df.name}
                      </option>
                    ))}
                  </select>
                </div>

                {(selectedArea || selectedDosage || query) && (
                  <button
                    type="button"
                    onClick={() => updateFilter('', '', '')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] bg-white border border-zeovus-border text-xs font-ui font-bold uppercase tracking-wider text-zeovus-ink hover:bg-zeovus-surface"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </form>
            </search>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-zeovus-border p-10 text-center space-y-3">
              <p className="text-base font-medium text-zeovus-ink">
                No formulations matched your current filter.
              </p>
              <p className="text-sm text-zeovus-slate">
                We export 60+ finished formulations across these therapeutic classes. Send us your molecule list for availability and quotation.
              </p>
              <div className="pt-2">
                <Link
                  to="/contact/"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-zeovus-blue text-white font-ui text-sm font-semibold"
                >
                  <span>Request product availability</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white border border-zeovus-border" tabIndex={0} role="region" aria-label="Finished formulations table">
              <table className="w-full text-left border-collapse">
                <thead className="bg-zeovus-surface border-b border-zeovus-border">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-ui text-xs font-bold uppercase tracking-wider text-zeovus-ink">Generic Name</th>
                    <th scope="col" className="px-5 py-3.5 font-ui text-xs font-bold uppercase tracking-wider text-zeovus-ink">Strength</th>
                    <th scope="col" className="px-5 py-3.5 font-ui text-xs font-bold uppercase tracking-wider text-zeovus-ink">Dosage Form</th>
                    <th scope="col" className="px-5 py-3.5 font-ui text-xs font-bold uppercase tracking-wider text-zeovus-ink">Commercial Pack</th>
                    <th scope="col" className="px-5 py-3.5 font-ui text-xs font-bold uppercase tracking-wider text-zeovus-ink">Therapeutic Area</th>
                    <th scope="col" className="px-5 py-3.5 font-ui text-xs font-bold uppercase tracking-wider text-zeovus-ink text-right">Enquiry</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zeovus-border">
                  {filteredProducts.map((item) => (
                    <tr key={item.id} className="hover:bg-zeovus-stone">
                      <th scope="row" className="px-5 py-4 text-sm font-bold text-zeovus-ink">
                        <div>{item.genericName}</div>
                        {item.releaseType && (
                          <div className="text-xs font-normal text-zeovus-muted mt-0.5">{item.releaseType}</div>
                        )}
                      </th>
                      <td className="px-5 py-4 text-sm text-zeovus-ink whitespace-nowrap">{item.strength}</td>
                      <td className="px-5 py-4 text-sm text-zeovus-slate">{item.dosageForm}</td>
                      <td className="px-5 py-4 text-sm text-zeovus-slate">{item.packSize}</td>
                      <td className="px-5 py-4 text-sm text-zeovus-slate">{item.therapeuticArea?.name}</td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <Link
                          to={`/contact/?product=${encodeURIComponent(`${item.genericName} ${item.strength} (${item.dosageForm})`)}`}
                          className="font-ui text-xs font-bold uppercase tracking-wider text-zeovus-blue hover:underline"
                        >
                          Quote
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* 3. Browse Available Dosage Forms */}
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
                      <button
                        type="button"
                        onClick={() => {
                          updateFilter(selectedArea, df.name, query);
                          window.scrollTo({ top: 520, behavior: 'smooth' });
                        }}
                        className="w-full text-left px-6 py-3.5 text-sm font-medium text-zeovus-ink hover:bg-zeovus-blue-light/50 hover:text-zeovus-blue transition-colors flex items-center justify-between"
                      >
                        <span>{df.name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-zeovus-muted" aria-hidden="true" />
                      </button>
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
