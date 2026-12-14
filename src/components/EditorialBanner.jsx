import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { assetUrl } from '../utils/url';

/**
 * AbbVie-inspired inset rounded-top-left navy hero/feature container
 * paired with the stepped TATA-blue photographic grading overlay.
 * No redundant eyebrow above headings (clean single-heading hierarchy).
 */
export default function EditorialBanner({
  title,
  accentLine,
  body,
  imageUrl,
  imageAlt = '',
  ctaText,
  ctaUrl,
  secondaryCtaText,
  secondaryCtaUrl,
  isHero = false,
  bottomPaddingClass = '',
}) {
  const HeadingTag = isHero ? 'h1' : 'h2';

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
      <section className="max-w-7xl mx-auto relative overflow-hidden rounded-tl-[28px] sm:rounded-tl-[40px] bg-zeovus-navy text-white">
        {imageUrl && (
          <img
            src={assetUrl(imageUrl)}
            alt={imageAlt}
            fetchPriority={isHero ? 'high' : 'auto'}
            loading={isHero ? 'eager' : 'lazy'}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}

        {/* Stepped TATA-blue image grading scrim */}
        <div className="absolute inset-0 banner-stepped-scrim pointer-events-none" aria-hidden="true" />
        <div className="absolute inset-0 banner-stepped-bars pointer-events-none" aria-hidden="true" />

        <div
          className={`relative z-10 px-6 sm:px-12 lg:px-16 ${
            bottomPaddingClass || (isHero ? 'py-20 sm:py-28' : 'py-16 sm:py-20')
          }`}
        >
          <div className="max-w-3xl space-y-6">
            <HeadingTag
              className={`font-display font-bold tracking-[-0.025em] leading-[1.1] ${
                isHero ? 'text-3xl sm:text-5xl lg:text-[54px]' : 'text-2xl sm:text-4xl lg:text-[42px]'
              }`}
            >
              <span className="text-white">{title}</span>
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
