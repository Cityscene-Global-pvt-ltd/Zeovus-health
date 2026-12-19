import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Globe2, PackageCheck } from 'lucide-react';
import { useApiResource } from '../hooks/useApi';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EditorialBanner from '../components/EditorialBanner';
import { assetUrl } from '../utils/url';

export default function Home({ bootstrap }) {
  const { data: page, loading: pageLoading, error: pageError, reload: reloadPage } = useApiResource('/api/public/pages/home');
  const { data: catalog, loading: catalogLoading } = useApiResource('/api/public/products');
  const { data: newsList, loading: newsLoading } = useApiResource('/api/public/news?limit=6');

  const [slideIdx, setSlideIdx] = useState(0);

  useDocumentMeta({
    title: page?.metaTitle,
    description: page?.metaDescription,
    canonical: page?.canonicalUrl,
  });

  if (pageLoading || catalogLoading || newsLoading) {
    return <LoadingState label="Loading Zeovus Health..." />;
  }

  if (pageError || !page) {
    return <ErrorState message={pageError || 'Home page content is unavailable.'} onRetry={reloadPage} />;
  }

  const getSection = (key) => page.sections?.find((s) => s.sectionKey === key) || null;
  const heroSec = getSection('hero_actions');
  const areasSec = getSection('therapeutic_areas');
  const supplySec = getSection('supply_flexibility');
  const qualitySec = getSection('quality_standards');
  const newsSec = getSection('news_heading');

  const statsItems = Array.isArray(heroSec?.items) ? heroSec.items : [];
  const therapeuticAreas = catalog?.therapeuticAreas || [];
  const authorities = bootstrap?.qualityAuthorities || [];
  const articles = Array.isArray(newsList) ? newsList : [];

  const settings = bootstrap?.settings || {};
  const homeVideoPrimary = settings.home_hero_video_url || '/assets/editorial/zeovus-manufacturing.mp4';
  const homeVideoSecondary = settings.home_hero_video_secondary_url || '/assets/editorial/zeovus-manufacturing.mp4#t=10';

  // Hero slides synced with the < • • • > blue dot carousel:
  // Videos managed via Admin Settings (home_hero_video_url / home_hero_video_secondary_url).
  const heroSlides = [
    {
      type: 'video',
      src: homeVideoPrimary,
      poster: heroSec?.imageUrl || '/assets/editorial/hero-export-operations.jpg',
      alt: 'Zeovus Health pharmaceutical manufacturing and export operations in India',
    },
    {
      type: 'image',
      src: '/assets/editorial/quality-control.jpg',
      alt: 'Quality control and analytical pharmaceutical testing at Zeovus Health',
    },
    {
      type: 'video',
      src: homeVideoSecondary,
      poster: '/assets/editorial/facility-manufacturing.jpg',
      alt: 'WHO-GMP aligned pharmaceutical production line and packaging operations',
    },
    {
      type: 'image',
      src: heroSec?.imageUrl || '/assets/editorial/hero-export-operations.jpg',
      alt: 'Zeovus Health leadership and finished formulation export operations',
    },
  ];

  const totalSlides = Math.max(articles.length, heroSlides.length, 1);
  const currentArticle = articles.length > 0 ? articles[slideIdx % articles.length] : null;
  const featuredArticle = articles.length > 0 ? articles[(slideIdx + 1) % articles.length] || currentArticle : null;

  const prevSlide = () => setSlideIdx((prev) => (prev - 1 + totalSlides) % totalSlides);
  const nextSlide = () => setSlideIdx((prev) => (prev + 1) % totalSlides);

  const formatDate = (d) =>
    d
      ? new Date(d)
          .toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })
          .toUpperCase()
      : '';

  const experienceStat = statsItems[0] || { stat: '20+', label: 'Years of global pharmaceutical leadership experience' };
  const portfolioStat = statsItems[1] || { stat: '60+', label: 'Finished formulations across core therapeutic areas' };

  const renderCarouselDots = (labelPrefix = 'Slide') => (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous slide"
        className="p-1.5 text-zeovus-navy hover:text-zeovus-blue transition-colors"
      >
        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
      </button>
      <div className="flex items-center gap-2.5" role="tablist" aria-label="Hero and news slides">
        {Array.from({ length: totalSlides }).map((_, i) => (
          <button
            key={`slide-dot-${i}`}
            type="button"
            role="tab"
            aria-selected={i === slideIdx % totalSlides}
            aria-label={`${labelPrefix} ${i + 1}`}
            onClick={() => setSlideIdx(i)}
            className={`w-2.5 h-2.5 rounded-full transition-colors ${
              i === slideIdx % totalSlides ? 'bg-zeovus-navy scale-110' : 'bg-[#B9C8DC] hover:bg-zeovus-blue-mid'
            }`}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="p-1.5 text-zeovus-navy hover:text-zeovus-blue transition-colors"
      >
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <div className="bg-white">
      {/* 1. AbbVie-style Multi-Slide Hero Carousel (synced with < • • • > blue dots) */}
      <EditorialBanner
        isHero
        title={page.h1}
        slides={heroSlides}
        activeSlideIndex={slideIdx}
        imageUrl={heroSec?.imageUrl}
        imageAlt="Zeovus Health pharmaceutical export operations in India"
        ctaText={heroSec?.ctaText}
        ctaUrl={heroSec?.ctaUrl}
        secondaryCtaText={heroSec?.secondaryCtaText}
        secondaryCtaUrl={heroSec?.secondaryCtaUrl}
        bottomPaddingClass={articles.length > 0 ? 'pt-36 pb-20 sm:pt-28 sm:pb-48' : 'pt-32 pb-20 sm:py-28'}
      />

      {/* 2. AbbVie Overlapping White Card (News + Featured + < • • • > Blue Dots visible on Mobile & Desktop) */}
      {articles.length > 0 && (
        <section aria-label={newsSec?.heading || 'News and Featured Updates'} className="px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto -mt-12 sm:-mt-28 relative z-20">
            <div className="bg-white rounded-tl-[24px] shadow-[0_14px_40px_rgba(7,29,73,0.08)] border border-zeovus-border px-6 py-7 sm:px-10 sm:py-10">
              {/* Mobile-visible < • • • > dots right at the top of the card */}
              <div className="flex lg:hidden items-center justify-between pb-4 mb-5 border-b border-zeovus-border">
                <span className="font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-zeovus-muted">
                  Slide {(slideIdx % totalSlides) + 1} of {totalSlides}
                </span>
                {renderCarouselDots('Mobile slide')}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
                <div className="lg:col-span-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zeovus-navy pb-3 border-b border-zeovus-border">
                    {newsSec?.heading || 'News'}
                  </p>
                  {currentArticle && (
                    <div className="pt-5 space-y-2.5">
                      {currentArticle.publishedAt && (
                        <p className="text-[11px] font-bold tracking-[0.08em] text-zeovus-muted">
                          {formatDate(currentArticle.publishedAt)}
                        </p>
                      )}
                      <h2 className="text-lg sm:text-xl font-medium text-zeovus-navy leading-snug">
                        <Link to={`/news/${currentArticle.slug}/`} className="hover:text-zeovus-blue transition-colors">
                          {currentArticle.title}
                        </Link>
                      </h2>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zeovus-navy pb-3 border-b border-zeovus-border">
                    Featured
                  </p>
                  {featuredArticle && (
                    <div className="pt-5 flex flex-col sm:flex-row gap-5 items-start">
                      {featuredArticle.imageUrl && (
                        <Link to={`/news/${featuredArticle.slug}/`} className="w-full sm:w-48 shrink-0 overflow-hidden bg-zeovus-surface">
                          <img
                            src={assetUrl(featuredArticle.imageUrl)}
                            alt={featuredArticle.title}
                            className="w-full aspect-[16/10] object-cover"
                          />
                        </Link>
                      )}
                      <div className="space-y-2 min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-zeovus-muted">
                          {featuredArticle.publishedAt ? `${formatDate(featuredArticle.publishedAt)} · ` : ''}
                          <span className="text-zeovus-navy">{featuredArticle.category}</span>
                        </p>
                        <h3 className="text-base sm:text-lg font-medium text-zeovus-navy leading-snug">
                          <Link to={`/news/${featuredArticle.slug}/`} className="hover:text-zeovus-blue transition-colors">
                            {featuredArticle.title}
                          </Link>
                        </h3>
                        <Link
                          to={`/news/${featuredArticle.slug}/`}
                          className="inline-flex items-center gap-1 pt-1 text-[11px] font-bold uppercase tracking-[0.12em] text-zeovus-blue-mid hover:text-zeovus-blue-dark"
                        >
                          <span>Read article</span>
                          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* AbbVie < • • • > Blue Dots Control (desktop & bottom of card) */}
            <div className="hidden lg:flex pt-6 pb-2 items-center justify-between gap-4">
              {renderCarouselDots('View slide')}
              <span className="font-ui text-xs text-zeovus-muted">
                Slide {(slideIdx % totalSlides) + 1} of {totalSlides}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* 3. AbbVie Editorial Split: Verbatim Lead Paragraph + Experience/Portfolio Focus */}
      <section className="pt-14 pb-10 sm:pt-20 sm:pb-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-6">
              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.12] text-zeovus-navy">
                Finished medicines built for{' '}
                <span className="text-zeovus-blue-mid">global distribution.</span>
              </h2>
            </div>
            <div className="lg:col-span-6 space-y-4">
              <p className="text-base sm:text-lg text-zeovus-slate leading-relaxed">
                {page.lead}
              </p>
              <Link
                to="/about/"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-zeovus-blue-mid hover:text-zeovus-blue-dark transition-colors"
              >
                <span>About Zeovus Health</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Full-Width Supply Showcase (Static editorial photography + Stepped Blue Grading) */}
      {supplySec && (
        <div className="py-8">
          <section className="w-full relative overflow-hidden bg-zeovus-navy text-white min-h-[440px] flex items-center">
            <img
              src={assetUrl(supplySec.imageUrl || '/assets/editorial/export-logistics.jpg')}
              alt="Pharmaceutical order fulfilment and international logistics"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />

            <div className="absolute inset-0 banner-stepped-scrim pointer-events-none" aria-hidden="true" />
            <div className="absolute inset-y-0 left-0 banner-stepped-bars pointer-events-none" aria-hidden="true" />

            <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
              <div className="max-w-2xl space-y-5">
                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.12] text-white">
                  {supplySec.heading}
                </h2>
                <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
                  {supplySec.body}
                </p>
                {supplySec.ctaText && supplySec.ctaUrl && (
                  <div className="pt-2">
                    <Link
                      to={supplySec.ctaUrl}
                      className="inline-flex items-center gap-2 px-6 py-3 border border-white/75 text-white hover:bg-white hover:text-zeovus-navy text-xs font-bold uppercase tracking-[0.12em] transition-colors"
                    >
                      <span>{supplySec.ctaText}</span>
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 5. AbbVie 3-Column Feature + Fact Dashboard (6-3-3 layout) */}
      <section aria-label="Global reach and portfolio scale" className="py-8 sm:py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <Link
              to="/about/#global-outlook"
              className="lg:col-span-6 relative overflow-hidden rounded-tl-[28px] bg-zeovus-navy text-white p-8 sm:p-10 flex flex-col justify-end min-h-[260px] group"
            >
              <img
                src={assetUrl('/assets/editorial/commercial-packaging.jpg')}
                alt="Global pharmaceutical markets served by Zeovus Health"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <div className="absolute inset-0 banner-stepped-scrim pointer-events-none" aria-hidden="true" />
              <div className="relative z-10 space-y-2.5">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] leading-snug text-white">
                  20 country supply &amp; registration guides across Africa, CIS, Asia, and Latin America
                </h2>
                <span className="inline-flex items-center gap-1 pt-1 text-xs font-bold uppercase tracking-[0.12em] text-sky-300 group-hover:text-white">
                  <span>Explore Our Global Outlook</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </Link>

            <div className="lg:col-span-3 bg-zeovus-blue-light rounded-tl-[24px] p-8 flex flex-col justify-between min-h-[220px]">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zeovus-blue">
                Leadership Heritage
              </p>
              <div className="space-y-2 pt-6">
                <p className="text-5xl font-bold tracking-tight text-zeovus-navy">
                  {experienceStat.stat}
                </p>
                <p className="text-sm text-zeovus-slate leading-relaxed">
                  {experienceStat.label}
                </p>
              </div>
            </div>

            <div className="lg:col-span-3 bg-zeovus-navy text-white rounded-tl-[24px] p-8 flex flex-col justify-between min-h-[220px]">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-sky-300">
                Export Portfolio
              </p>
              <div className="space-y-2 pt-6">
                <p className="text-5xl font-bold tracking-tight text-white">
                  {portfolioStat.stat}
                </p>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {portfolioStat.label}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Therapeutic Areas (Clean two-column borderless index — ZERO boxes) */}
      {areasSec && (
        <section className="py-16 sm:py-20 bg-white border-t border-zeovus-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-10">
              <div className="lg:col-span-6">
                <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.12] text-zeovus-navy">
                  Medicines across{' '}
                  <span className="text-zeovus-blue-mid">therapeutic areas.</span>
                </h2>
              </div>
              <div className="lg:col-span-6 space-y-4">
                <p className="text-base sm:text-lg text-zeovus-slate leading-relaxed">
                  {areasSec.body}
                </p>
                {areasSec.ctaText && areasSec.ctaUrl && (
                  <Link
                    to={areasSec.ctaUrl}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-zeovus-blue-mid hover:text-zeovus-blue-dark transition-colors"
                  >
                    <span>{areasSec.ctaText}</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            {therapeuticAreas.length > 0 && (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-14 border-t border-zeovus-border">
                {therapeuticAreas.map((area) => (
                  <li key={area.id} className="border-b border-zeovus-border">
                    <Link
                      to={`/products/?area=${area.slug}`}
                      className="group py-4 flex items-center justify-between gap-4 hover:pl-1.5 transition-all"
                    >
                      <div className="min-w-0">
                        <span className="block text-base font-semibold text-zeovus-navy group-hover:text-zeovus-blue transition-colors">
                          {area.name}
                        </span>
                        <span className="block text-sm text-zeovus-slate truncate">
                          {area.medicineClasses}
                        </span>
                      </div>
                      <ChevronRight
                        className="w-4 h-4 text-zeovus-blue-mid shrink-0 group-hover:translate-x-0.5 transition-transform"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* 7. Zeovus Group Impact & Sustainability Band */}
      <section
        aria-label="Zeovus Group sustainability and community commitments"
        className="relative w-full overflow-hidden py-16 sm:py-24 lg:py-28"
      >
        <img
          src={assetUrl('/assets/editorial/zeovus-impact-park.jpg')}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-zeovus-navy/10 pointer-events-none"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
            <article className="bg-white p-8 sm:p-10 shadow-[0_14px_38px_rgba(7,29,73,0.14)] flex flex-col justify-between min-h-[300px] sm:min-h-[330px]">
              <p className="font-ui text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] text-zeovus-navy">
                Net Zero Goals
              </p>
              <p className="font-display text-6xl sm:text-[72px] font-light tracking-[-0.03em] leading-none text-zeovus-blue-mid my-6">
                2035
              </p>
              <p className="text-base sm:text-[17px] text-zeovus-navy leading-snug">
                The Zeovus Group&rsquo;s target for net zero emissions.
              </p>
            </article>

            <article className="bg-white p-8 sm:p-10 shadow-[0_14px_38px_rgba(7,29,73,0.14)] flex flex-col justify-between min-h-[300px] sm:min-h-[330px]">
              <p className="font-ui text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] text-zeovus-navy">
                Human Rights &amp; Equality
              </p>
              <p className="font-display text-4xl sm:text-[42px] font-normal tracking-[-0.02em] leading-[1.12] text-zeovus-navy my-6">
                Equal opportunity
              </p>
              <p className="text-base sm:text-[17px] text-zeovus-navy leading-snug">
                Fair treatment at work and across our supply chain.
              </p>
            </article>

            <article className="bg-white p-8 sm:p-10 shadow-[0_14px_38px_rgba(7,29,73,0.14)] flex flex-col justify-between min-h-[300px] sm:min-h-[330px]">
              <p className="font-ui text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] text-zeovus-navy">
                Spark of Joy
              </p>
              <p className="font-display text-6xl sm:text-[72px] font-light tracking-[-0.03em] leading-none text-zeovus-blue-mid my-6">
                1%
              </p>
              <p className="text-base sm:text-[17px] text-zeovus-navy leading-snug">
                of Group profits pledged to support children&rsquo;s nutrition and education.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 8. Quality Standards & Regulatory Authorities (Clean box-free list on ice background) */}
      {qualitySec && (
        <section className="py-16 sm:py-20 bg-zeovus-surface border-t border-zeovus-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.15] text-zeovus-navy">
                  Quality standards and{' '}
                  <span className="text-zeovus-blue-mid">regulatory authorities.</span>
                </h2>
                {qualitySec.body && (
                  <p className="text-base text-zeovus-slate leading-relaxed">
                    {qualitySec.body}
                  </p>
                )}
                <div className="pt-2 flex flex-wrap gap-6 text-xs font-bold uppercase tracking-[0.12em] text-zeovus-blue-mid">
                  <Link to="/capabilities/" className="inline-flex items-center gap-1.5 hover:text-zeovus-blue-dark">
                    <PackageCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Quality documents</span>
                  </Link>
                  <Link to="/about/#global-outlook" className="inline-flex items-center gap-1.5 hover:text-zeovus-blue-dark">
                    <Globe2 className="w-4 h-4" aria-hidden="true" />
                    <span>Global directory</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 border-t border-zeovus-border">
                <ul className="grid grid-cols-1 sm:grid-cols-2 divide-y divide-zeovus-border sm:gap-x-10">
                  {authorities.map((auth) => {
                    const fallbackSlug = auth.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                    const logoSrc = assetUrl(auth.logoUrl || `/assets/authorities/${fallbackSlug}.png`);
                    return (
                      <li key={auth.id} className="py-5 border-b border-zeovus-border flex items-center gap-5">
                        <div className="w-16 h-16 sm:w-[76px] sm:h-[76px] shrink-0 flex items-center justify-center">
                          <img
                            src={logoSrc}
                            alt={`${auth.name} official logo`}
                            width="76"
                            height="76"
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                        <div>
                          <span className="block text-base font-bold text-zeovus-navy">{auth.name}</span>
                          {auth.fullTitle && (
                            <span className="block text-xs text-zeovus-slate mt-0.5">{auth.fullTitle}</span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
