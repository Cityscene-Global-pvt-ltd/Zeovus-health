import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Pause, Play } from 'lucide-react';
import { assetUrl } from '../utils/url';

/**
 * AbbVie-inspired inset rounded-top-left navy hero/feature container
 * paired with the stepped TATA-blue photographic/video grading overlay.
 * Supports multi-slide hero carousels with selective video (2-3 slides) and photography.
 */
export default function EditorialBanner({
  title,
  accentLine,
  body,
  imageUrl,
  imageAlt = '',
  slides = null,
  activeSlideIndex = 0,
  ctaText,
  ctaUrl,
  secondaryCtaText,
  secondaryCtaUrl,
  isHero = false,
  bottomPaddingClass = '',
}) {
  const HeadingTag = isHero ? 'h1' : 'h2';
  const [heroVideoPaused, setHeroVideoPaused] = useState(false);
  const activeVideoRef = useRef(null);

  const normalizedSlides =
    Array.isArray(slides) && slides.length > 0
      ? slides
      : imageUrl
        ? [{ type: 'image', src: imageUrl, alt: imageAlt }]
        : [];

  const activeSlide = normalizedSlides[activeSlideIndex % Math.max(normalizedSlides.length, 1)] || null;

  useEffect(() => {
    setHeroVideoPaused(false);
    if (activeVideoRef.current) {
      activeVideoRef.current.play().catch(() => {});
    }
  }, [activeSlideIndex, activeSlide?.src]);

  const toggleHeroVideo = () => {
    const el = activeVideoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setHeroVideoPaused(false);
    } else {
      el.pause();
      setHeroVideoPaused(true);
    }
  };

  const renderCta = (text, url, primary) => {
    if (!text || !url) return null;
    const isExternal = /^https?:\/\//i.test(url);

    if (primary) {
      const classes =
        'inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-sky-300 hover:text-white transition-colors py-2';
      if (isExternal) {
        return (
          <a href={url} target="_blank" rel="noopener noreferrer" className={classes}>
            <span>{text}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </a>
        );
      }
      return (
        <Link to={url} className={classes}>
          <span>{text}</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      );
    }

    const secondaryClasses =
      'inline-flex items-center gap-2 px-5 py-2.5 border border-white/60 text-white hover:bg-white/10 text-xs font-bold uppercase tracking-[0.1em] transition-colors';
    if (isExternal) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className={secondaryClasses}>
          <span>{text}</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      );
    }
    return (
      <Link to={url} className={secondaryClasses}>
        <span>{text}</span>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
      </Link>
    );
  };

  return (
    <div className="bg-white px-3 sm:px-6 lg:px-8 pt-2">
      <section className="max-w-7xl mx-auto relative overflow-hidden rounded-tl-[28px] sm:rounded-tl-[40px] bg-zeovus-navy text-white min-h-[380px] sm:min-h-[460px]">
        {normalizedSlides.map((slide, idx) => {
          const isCurrent = idx === (activeSlideIndex % Math.max(normalizedSlides.length, 1));
          if (slide.type === 'video') {
            return (
              <video
                key={`slide-video-${idx}-${slide.src}`}
                ref={isCurrent ? activeVideoRef : null}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster={slide.poster ? assetUrl(slide.poster) : undefined}
                aria-hidden="true"
                className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${
                  isCurrent ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <source src={assetUrl(slide.src)} type="video/mp4" />
              </video>
            );
          }

          return (
            <img
              key={`slide-img-${idx}-${slide.src}`}
              src={assetUrl(slide.src)}
              alt={isCurrent ? (slide.alt || imageAlt) : ''}
              fetchPriority={isHero && idx === 0 ? 'high' : 'auto'}
              loading={isHero && idx === 0 ? 'eager' : 'lazy'}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${
                isCurrent ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
          );
        })}

        {/* Stepped TATA-blue image/video grading scrim (keeps right/upper subject crisp) */}
        <div className="absolute inset-0 banner-stepped-scrim pointer-events-none" aria-hidden="true" />
        <div className="absolute inset-0 banner-stepped-bars pointer-events-none" aria-hidden="true" />

        {activeSlide?.type === 'video' && (
          <button
            type="button"
            onClick={toggleHeroVideo}
            aria-label={heroVideoPaused ? 'Play hero background video' : 'Pause hero background video'}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 bg-zeovus-navy/75 hover:bg-zeovus-navy border border-white/35 text-white font-ui text-[11px] font-semibold uppercase tracking-[0.08em] backdrop-blur-sm transition-colors"
          >
            {heroVideoPaused ? <Play className="w-3 h-3" aria-hidden="true" /> : <Pause className="w-3 h-3" aria-hidden="true" />}
            <span>{heroVideoPaused ? 'Play' : 'Pause'}</span>
          </button>
        )}

        <div
          className={`relative z-10 px-6 sm:px-12 lg:px-16 ${
            bottomPaddingClass || (isHero ? 'pt-32 pb-20 sm:pt-28 sm:pb-32' : 'pt-28 pb-14 sm:py-20')
          }`}
        >
          <div className="max-w-3xl space-y-6">
            <HeadingTag
              className={`font-display font-bold tracking-[-0.025em] leading-[1.1] ${
                isHero ? 'text-3xl sm:text-5xl lg:text-[54px]' : 'text-2xl sm:text-4xl lg:text-[42px]'
              }`}
            >
              <span className="text-white drop-shadow-[0_2px_10px_rgba(7,29,73,0.45)]">{title}</span>
              {accentLine && <span className="block text-sky-300 mt-1">{accentLine}</span>}
            </HeadingTag>

            {body && (
              <p className="text-base sm:text-lg text-slate-100/95 leading-relaxed max-w-2xl">
                {body}
              </p>
            )}

            {(ctaText || secondaryCtaText) && (
              <div className="pt-1 flex flex-wrap items-center gap-6">
                {renderCta(ctaText, ctaUrl, true)}
                {renderCta(secondaryCtaText, secondaryCtaUrl, false)}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
