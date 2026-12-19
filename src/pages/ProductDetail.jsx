import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ArrowLeft, ChevronRight, Package, ShieldCheck } from 'lucide-react';
import { useApiResource } from '../hooks/useApi';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import NotFound from './NotFound';

function SpecRow({ label, value }) {
  if (!value || !String(value).trim()) return null;
  return (
    <tr className="bg-white">
      <th
        scope="row"
        className="w-1/3 sm:w-64 px-5 sm:px-6 py-4 text-left align-top font-ui text-xs sm:text-sm font-bold uppercase tracking-wider text-zeovus-slate bg-zeovus-stone border-r border-zeovus-border"
      >
        {label}
      </th>
      <td className="px-5 sm:px-6 py-4 text-sm sm:text-base text-zeovus-ink leading-relaxed">
        {value}
      </td>
    </tr>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const { data: product, loading, error, notFound, reload } = useApiResource(
    slug ? `/api/public/catalogue/${encodeURIComponent(slug)}` : null
  );
  const { data: allItems } = useApiResource('/api/public/catalogue');

  useDocumentMeta({
    title: product ? `${product.name} | Zeovus Health` : 'Product Details | Zeovus Health',
    description: product?.description
      ? product.description.slice(0, 155)
      : 'Finished pharmaceutical formulation export specifications from Zeovus Health.',
    canonical: product ? `https://zeovushealth.com/products/${product.slug}/` : undefined,
  });

  const relatedProducts = useMemo(() => {
    if (!product || !Array.isArray(allItems)) return [];
    return allItems
      .filter(
        (item) =>
          item.slug !== product.slug &&
          (item.dosageForm === product.dosageForm ||
            item.therapeuticAreaSlugs?.some((s) => product.therapeuticAreaSlugs?.includes(s)))
      )
      .slice(0, 4);
  }, [product, allItems]);

  if (loading) {
    return <LoadingState label="Loading product specifications..." />;
  }

  if (notFound) {
    return <NotFound />;
  }

  if (error || !product) {
    return <ErrorState message={error || 'Product details are unavailable.'} onRetry={reload} />;
  }

  const enquiryUrl = `/contact/?product=${encodeURIComponent(
    `${product.name} (${product.productId})`
  )}`;

  const hasPackaging =
    Boolean(product.primaryPackaging) ||
    Boolean(product.secondaryPackaging) ||
    Boolean(product.specialHandling);

  return (
    <div className="bg-white">
      {/* Full-bleed Navy Header Band */}
      <section className="w-full bg-zeovus-navy text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-ui text-slate-300">
              <li>
                <Link to="/" className="hover:text-white hover:underline underline-offset-4">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </li>
              <li>
                <Link to="/products/" className="hover:text-white hover:underline underline-offset-4">
                  Products
                </Link>
              </li>
              {product.dosageForm && (
                <>
                  <li aria-hidden="true">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </li>
                  <li>
                    <Link
                      to={`/products/?form=${encodeURIComponent(product.dosageForm)}`}
                      className="hover:text-white hover:underline underline-offset-4"
                    >
                      {product.dosageForm}
                    </Link>
                  </li>
                </>
              )}
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </li>
              <li aria-current="page" className="text-white font-semibold truncate max-w-[260px] sm:max-w-md">
                {product.productId}
              </li>
            </ol>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="px-2.5 py-1 bg-sky-500/20 border border-sky-300/40 text-sky-200 font-ui text-xs font-bold uppercase tracking-wider">
              ID: {product.productId}
            </span>
            {product.dosageForm && (
              <span className="px-2.5 py-1 bg-white/10 text-slate-100 font-ui text-xs font-semibold">
                {product.dosageForm}
              </span>
            )}
            {product.pharmacopoeialStandards && (
              <span className="px-2.5 py-1 bg-white/10 text-slate-100 font-ui text-xs font-semibold">
                {product.pharmacopoeialStandards}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] leading-[1.12] text-white mb-4">
            {product.name}
          </h1>

          {product.genericNameAndForm && (
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-3xl">
              {product.genericNameAndForm}
            </p>
          )}

          {product.therapeuticAreas?.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {product.therapeuticAreas.map((area, idx) => (
                <Link
                  key={area}
                  to={`/products/?area=${encodeURIComponent(product.therapeuticAreaSlugs?.[idx] || '')}`}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-ui font-medium text-sky-200 transition-colors"
                >
                  {area}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Overview & Description */}
          <div className="lg:col-span-8 space-y-8">
            <section className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-zeovus-navy">
                Product overview
              </h2>
              {product.description && (
                <p className="text-base text-zeovus-slate leading-relaxed">
                  {product.description}
                </p>
              )}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {product.therapeuticCategory && (
                  <div className="p-4 bg-zeovus-surface border border-zeovus-border">
                    <dt className="font-ui text-[11px] font-bold uppercase tracking-widest text-zeovus-muted mb-1">
                      Therapeutic Category
                    </dt>
                    <dd className="text-sm font-semibold text-zeovus-navy">{product.therapeuticCategory}</dd>
                  </div>
                )}
                {product.availableVariants && (
                  <div className="p-4 bg-zeovus-surface border border-zeovus-border">
                    <dt className="font-ui text-[11px] font-bold uppercase tracking-widest text-zeovus-muted mb-1">
                      Available Variants
                    </dt>
                    <dd className="text-sm font-semibold text-zeovus-navy">{product.availableVariants}</dd>
                  </div>
                )}
              </dl>
              {product.strengthAndComposition && (
                <div className="p-5 bg-zeovus-blue-light/60 border border-zeovus-border">
                  <h3 className="font-ui text-xs font-bold uppercase tracking-widest text-zeovus-blue mb-1.5">
                    Strength &amp; Composition
                  </h3>
                  <p className="text-sm sm:text-base text-zeovus-ink leading-relaxed">
                    {product.strengthAndComposition}
                  </p>
                </div>
              )}
            </section>

            {/* Specifications Table (Empty fields automatically hidden) */}
            <section className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-zeovus-navy">
                Product specifications
              </h2>
              <div className="overflow-x-auto border border-zeovus-border">
                <table className="w-full border-collapse">
                  <tbody className="divide-y divide-zeovus-border">
                    <SpecRow label="Active Ingredient (API)" value={product.api} />
                    <SpecRow label="Strength & Dosage Form" value={product.strengthAndDosageForm} />
                    <SpecRow label="Route of Administration" value={product.routeOfAdministration} />
                    <SpecRow label="Available Pack Sizes" value={product.packSizes} />
                    <SpecRow label="Shelf Life" value={product.shelfLife} />
                    <SpecRow label="Storage Conditions" value={product.storageConditions} />
                    <SpecRow label="Pharmacopoeial Standards" value={product.pharmacopoeialStandards} />
                  </tbody>
                </table>
              </div>
            </section>

            {/* Packaging & Handling (Shelf life & storage shown once above per Field Guide) */}
            {hasPackaging && (
              <section className="space-y-4">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-zeovus-navy flex items-center gap-2.5">
                  <Package className="w-6 h-6 text-zeovus-blue" aria-hidden="true" />
                  <span>Packaging &amp; handling</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {product.primaryPackaging && (
                    <div className="p-5 border border-zeovus-border bg-zeovus-stone space-y-1.5">
                      <h3 className="font-ui text-xs font-bold uppercase tracking-wider text-zeovus-slate">
                        Primary Packaging
                      </h3>
                      <p className="text-sm text-zeovus-ink leading-relaxed">{product.primaryPackaging}</p>
                    </div>
                  )}
                  {product.secondaryPackaging && (
                    <div className="p-5 border border-zeovus-border bg-zeovus-stone space-y-1.5">
                      <h3 className="font-ui text-xs font-bold uppercase tracking-wider text-zeovus-slate">
                        Secondary Packaging
                      </h3>
                      <p className="text-sm text-zeovus-ink leading-relaxed">{product.secondaryPackaging}</p>
                    </div>
                  )}
                  {product.specialHandling && (
                    <div className="p-5 border border-zeovus-border bg-zeovus-stone space-y-1.5">
                      <h3 className="font-ui text-xs font-bold uppercase tracking-wider text-zeovus-slate">
                        Special Handling
                      </h3>
                      <p className="text-sm text-zeovus-ink leading-relaxed">{product.specialHandling}</p>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>

          {/* Right: Export Quotation Card */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-zeovus-blue text-white p-7 space-y-5 sticky top-28">
              <div className="space-y-2">
                <p className="font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-sky-200">
                  Export Supply
                </p>
                <h2 className="text-2xl font-bold tracking-tight leading-snug">
                  Request a quotation for {product.productId}
                </h2>
                <p className="text-sm text-sky-100 leading-relaxed">
                  {product.supplyOptions || 'Contact Zeovus Health for a branded or generic supply quote.'}
                </p>
              </div>

              <Link
                to={enquiryUrl}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-white text-zeovus-blue-dark hover:bg-zeovus-blue-light font-ui text-sm font-bold transition-colors"
              >
                <span>Enquire about this product</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <div className="pt-4 border-t border-white/20 flex items-start gap-2.5 text-xs text-sky-100 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-sky-200 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Commercial specs, pack counts, shelf life, and pharmacopoeial standards are confirmed against destination-market registration dossiers before release.
                </span>
              </div>
            </div>

            <Link
              to="/products/"
              className="inline-flex items-center gap-2 font-ui text-sm font-semibold text-zeovus-blue hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to full product catalogue</span>
            </Link>
          </aside>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="pt-10 border-t border-zeovus-border">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-zeovus-navy mb-6">
              Related formulations
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/products/${rel.slug}/`}
                  className="group p-5 border border-zeovus-border bg-zeovus-stone hover:bg-white hover:border-zeovus-blue transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <span className="inline-block font-ui text-[11px] font-bold uppercase tracking-wider text-zeovus-blue">
                      {rel.productId} &middot; {rel.dosageForm}
                    </span>
                    <h3 className="font-ui text-sm font-bold text-zeovus-navy group-hover:text-zeovus-blue leading-snug">
                      {rel.name}
                    </h3>
                    {rel.therapeuticCategory && (
                      <p className="text-xs text-zeovus-slate line-clamp-2">{rel.therapeuticCategory}</p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 font-ui text-xs font-bold text-zeovus-blue">
                    <span>View details</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
