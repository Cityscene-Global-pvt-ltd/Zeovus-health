import React, { useMemo, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApiResource } from '../hooks/useApi';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EditorialBanner from '../components/EditorialBanner';

const PAGE_SIZE = 24;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedArea = searchParams.get('area') || '';
  const selectedForm = searchParams.get('form') || '';
  const [query, setQuery] = useState('');
  const [pageNum, setPageNum] = useState(1);

  const { data: page, loading: pageLoading, error: pageError, reload: reloadPage } = useApiResource('/api/public/pages/products');
  const { data: catalog, loading: catalogLoading, error: catalogError } = useApiResource('/api/public/products');
  const { data: catalogueItems, loading: listLoading } = useApiResource('/api/public/catalogue');

  useDocumentMeta({
    title: page?.metaTitle,
    description: page?.metaDescription,
    canonical: page?.canonicalUrl,
  });

  useEffect(() => {
    setPageNum(1);
  }, [selectedArea, selectedForm, query]);

  const therapeuticAreas = catalog?.therapeuticAreas || [];
  const dosageForms = catalog?.dosageForms || [];
  const productsList = Array.isArray(catalogueItems) ? catalogueItems : [];

  const formsByCategory = useMemo(() => {
    const grouped = new Map();
    for (const f of dosageForms) {
      if (!grouped.has(f.category)) grouped.set(f.category, []);
      grouped.get(f.category).push(f);
    }
    return Array.from(grouped.entries()).map(([category, items]) => ({ category, items }));
  }, [dosageForms]);

  const availableFormOptions = useMemo(() => {
    const set = new Set();
    for (const p of productsList) {
      if (p.dosageForm) set.add(p.dosageForm);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [productsList]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return productsList.filter((item) => {
      if (selectedArea && !(item.therapeuticAreaSlugs || []).includes(selectedArea)) {
        return false;
      }
      if (selectedForm && (item.dosageForm || '').toLowerCase() !== selectedForm.toLowerCase()) {
        return false;
      }
      if (q) {
        const hay = `${item.productId} ${item.name} ${item.therapeuticCategory} ${item.dosageForm} ${item.strengthAndDosageForm} ${(item.therapeuticAreas || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [productsList, selectedArea, selectedForm, query]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const pagedProducts = filteredProducts.slice((pageNum - 1) * PAGE_SIZE, pageNum * PAGE_SIZE);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
    const el = document.getElementById('product-catalogue');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clearFilters = () => {
    setQuery('');
    setSearchParams({}, { replace: true });
  };

  if (pageLoading || catalogLoading || listLoading) {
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

      {/* 1. Individual Product Catalogue (252 Publishable Formulations from Excel) */}
      <section id="product-catalogue" className="py-16 bg-white border-b border-zeovus-border scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.14] text-zeovus-navy">
                Finished formulation catalogue
              </h2>
              <p className="text-base text-zeovus-slate">
                Showing <strong className="text-zeovus-navy">{filteredProducts.length}</strong> of{' '}
                {productsList.length} finished formulations ready for distributor, institutional, and tender enquiries.
              </p>
            </div>

            {(selectedArea || selectedForm || query) && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-zeovus-border text-xs font-ui font-bold uppercase tracking-wider text-zeovus-navy hover:bg-zeovus-surface self-start lg:self-auto"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            )}
          </div>

          {/* Search + Filters */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-8">
            <div className="md:col-span-5 relative">
              <label htmlFor="catalogue-search" className="sr-only">
                Search products by name, ID, or category
              </label>
              <Search
                className="w-4 h-4 text-zeovus-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="catalogue-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by molecule, strength, ID (e.g. S01)..."
                className="w-full pl-10 pr-4 py-2.5 min-h-[44px] bg-zeovus-stone border border-zeovus-border text-sm text-zeovus-ink"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="filter-area" className="sr-only">
                Filter by therapeutic area
              </label>
              <select
                id="filter-area"
                value={selectedArea}
                onChange={(e) => updateFilter('area', e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-zeovus-stone border border-zeovus-border text-sm text-zeovus-ink"
              >
                <option value="">All therapeutic areas</option>
                {therapeuticAreas.map((area) => (
                  <option key={area.id} value={area.slug}>
                    {area.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="filter-form" className="sr-only">
                Filter by dosage form
              </label>
              <select
                id="filter-form"
                value={selectedForm}
                onChange={(e) => updateFilter('form', e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-zeovus-stone border border-zeovus-border text-sm text-zeovus-ink"
              >
                <option value="">All dosage forms</option>
                {availableFormOptions.map((formName) => (
                  <option key={formName} value={formName}>
                    {formName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {pagedProducts.length === 0 ? (
            <div className="border border-zeovus-border bg-zeovus-stone p-10 text-center space-y-3">
              <p className="text-base font-semibold text-zeovus-navy">No products matched your filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-5 py-2.5 bg-zeovus-blue text-white font-ui text-xs font-bold uppercase tracking-wider"
              >
                Show all formulations
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {pagedProducts.map((item) => (
                <article
                  key={item.productId}
                  className="border border-zeovus-border bg-white hover:border-zeovus-blue transition-colors p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-ui font-bold uppercase tracking-wider">
                      <span className="text-zeovus-blue">{item.productId}</span>
                      <span className="text-zeovus-muted truncate">{item.dosageForm}</span>
                    </div>
                    <h3 className="font-ui text-base font-bold text-zeovus-navy leading-snug">
                      <Link to={`/products/${item.slug}/`} className="hover:text-zeovus-blue transition-colors">
                        {item.name}
                      </Link>
                    </h3>
                    {item.therapeuticCategory && (
                      <p className="text-xs text-zeovus-slate">{item.therapeuticCategory}</p>
                    )}
                    <div className="pt-1 flex flex-wrap gap-1.5">
                      {item.routeOfAdministration && (
                        <span className="px-2 py-0.5 bg-zeovus-surface text-[11px] font-medium text-zeovus-navy">
                          {item.routeOfAdministration}
                        </span>
                      )}
                      {item.pharmacopoeialStandards && (
                        <span className="px-2 py-0.5 bg-zeovus-blue-light text-[11px] font-semibold text-zeovus-blue">
                          {item.pharmacopoeialStandards}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zeovus-border/70 flex items-center justify-between gap-3">
                    <Link
                      to={`/products/${item.slug}/`}
                      className="inline-flex items-center gap-1 font-ui text-xs font-bold uppercase tracking-wider text-zeovus-blue hover:underline"
                    >
                      <span>Specifications</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/contact/?product=${encodeURIComponent(`${item.name} (${item.productId})`)}`}
                      className="font-ui text-xs font-semibold text-zeovus-slate hover:text-zeovus-navy"
                    >
                      Enquire
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Product catalogue pagination"
              className="mt-10 flex items-center justify-center gap-3"
            >
              <button
                type="button"
                disabled={pageNum <= 1}
                onClick={() => {
                  setPageNum((p) => Math.max(1, p - 1));
                  document.getElementById('product-catalogue')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 px-4 py-2 border border-zeovus-border text-xs font-ui font-bold text-zeovus-navy disabled:opacity-40 hover:bg-zeovus-surface"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <span className="font-ui text-xs font-semibold text-zeovus-slate px-2">
                Page {pageNum} of {totalPages}
              </span>
              <button
                type="button"
                disabled={pageNum >= totalPages}
                onClick={() => {
                  setPageNum((p) => Math.min(totalPages, p + 1));
                  document.getElementById('product-catalogue')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 px-4 py-2 border border-zeovus-border text-xs font-ui font-bold text-zeovus-navy disabled:opacity-40 hover:bg-zeovus-surface"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      </section>

      {/* 2. Therapeutic Areas Index */}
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
                    Filter / Enquiry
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
                        <button
                          type="button"
                          onClick={() => updateFilter('area', area.slug)}
                          className="text-left hover:text-zeovus-blue transition-colors"
                        >
                          {area.name}
                        </button>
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
