import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import { useApiResource } from '../hooks/useApi';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EditorialBanner from '../components/EditorialBanner';

export default function Capabilities({ bootstrap }) {
  const { data: page, loading: pageLoading, error: pageError, reload: reloadPage } = useApiResource('/api/public/pages/capabilities');
  const { data: catalog, loading: catalogLoading } = useApiResource('/api/public/products');

  useDocumentMeta({
    title: page?.metaTitle,
    description: page?.metaDescription,
    canonical: page?.canonicalUrl,
  });

  const formsByCategory = useMemo(() => {
    const forms = catalog?.dosageForms || [];
    const grouped = new Map();
    for (const f of forms) {
      if (!grouped.has(f.category)) grouped.set(f.category, []);
      grouped.get(f.category).push(f);
    }
    return Array.from(grouped.entries()).map(([category, items]) => ({ category, items }));
  }, [catalog]);

  if (pageLoading || catalogLoading) {
    return <LoadingState label="Loading export capabilities..." />;
  }

  if (pageError || !page) {
    return <ErrorState message={pageError || 'Capabilities content is unavailable.'} onRetry={reloadPage} />;
  }

  const getSection = (key) => page.sections?.find((s) => s.sectionKey === key) || null;
  const formsSec = getSection('dosage_forms');
  const moqSec = getSection('moq_to_tenders');
  const qaSec = getSection('quality_documents');
  const qaDocs = Array.isArray(qaSec?.items) ? qaSec.items : [];

  const capabilitiesVideoUrl =
    bootstrap?.settings?.capabilities_hero_video_url || '/assets/editorial/zeovus-manufacturing.mp4';

  return (
    <div className="bg-white">
      <EditorialBanner
        isHero
        title={page.h1}
        body={page.lead}
        slides={[
          {
            type: 'video',
            src: capabilitiesVideoUrl,
            poster: formsSec?.imageUrl || '/assets/editorial/facility-manufacturing.jpg',
            alt: 'Pharmaceutical finished formulation manufacturing facility',
          },
        ]}
        imageUrl={formsSec?.imageUrl || '/assets/editorial/facility-manufacturing.jpg'}
        imageAlt="Pharmaceutical finished formulation manufacturing facility"
      />

      {/* Dosage forms we export */}
      {formsSec && (
        <section className="py-16 sm:py-20 bg-white border-b border-zeovus-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-3 mb-10">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.14] text-zeovus-navy">
                {formsSec.heading}
              </h2>
              {formsSec.body && (
                <p className="text-base sm:text-lg text-zeovus-slate leading-relaxed">
                  {formsSec.body}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {formsByCategory.map((group) => (
                <div key={group.category} className="rounded-tl-2xl overflow-hidden border border-zeovus-border bg-zeovus-stone">
                  <div className="px-6 py-4 bg-zeovus-blue text-white">
                    <h3 className="font-ui text-sm font-bold uppercase tracking-wider">
                      {group.category}
                    </h3>
                  </div>
                  <ul className="divide-y divide-zeovus-border bg-white">
                    {group.items.map((item) => (
                      <li key={item.id} className="px-6 py-3.5 text-sm sm:text-base font-medium text-zeovus-ink">
                        {item.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* From a small MOQ to scheduled deliveries */}
      {moqSec && (
        <EditorialBanner
          eyebrow={moqSec.eyebrow}
          title={moqSec.heading}
          body={moqSec.body}
          imageUrl={moqSec.imageUrl}
          imageAlt="International pharmaceutical freight and scheduled tender supply"
        />
      )}

      {/* Quality assurance and documents supplied with an order */}
      {qaSec && (
        <section className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.14] text-zeovus-navy">
                  {qaSec.heading}
                </h2>
                <p className="text-base sm:text-lg text-zeovus-slate leading-relaxed">
                  {qaSec.body}
                </p>
                {qaSec.ctaText && qaSec.ctaUrl && (
                  <div className="pt-3">
                    <Link
                      to={qaSec.ctaUrl}
                      className="inline-flex items-center gap-2 px-6 py-3.5 bg-zeovus-blue hover:bg-zeovus-blue-dark text-white font-ui text-sm font-semibold transition-colors"
                    >
                      <span>{qaSec.ctaText}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>

              <div className="lg:col-span-7">
                <ul className="border border-zeovus-border divide-y divide-zeovus-border bg-zeovus-stone">
                  {qaDocs.map((docItem, index) => (
                    <li key={index} className="px-6 py-4 bg-white flex items-start gap-3.5">
                      <Check className="w-5 h-5 text-zeovus-blue shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="text-base text-zeovus-ink font-medium">{docItem}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
