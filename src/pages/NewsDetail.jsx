import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';
import { useApiResource } from '../hooks/useApi';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import NotFound from './NotFound';
import { assetUrl } from '../utils/url';

export default function NewsDetail() {
  const { slug } = useParams();
  const { data: article, loading, error, notFound, reload } = useApiResource(
    slug ? `/api/public/news/${encodeURIComponent(slug)}` : null
  );

  useDocumentMeta({
    title: article?.metaTitle || (article ? `${article.title} | Zeovus Health` : undefined),
    description: article?.metaDescription || article?.excerpt,
    canonical: article ? `https://zeovushealth.com/news/${article.slug}/` : undefined,
  });

  if (loading) return <LoadingState label="Loading article..." />;
  if (notFound) return <NotFound />;
  if (error || !article) return <ErrorState message={error || 'Article unavailable.'} onRetry={reload} />;

  return (
    <div className="bg-white py-14 sm:py-16">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/news/"
          className="inline-flex items-center gap-2 font-ui text-sm font-semibold text-zeovus-blue hover:underline mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to all updates</span>
        </Link>

        <div className="flex items-center gap-4 text-xs font-ui text-zeovus-muted mb-3">
          <span className="font-bold uppercase tracking-wider text-zeovus-brown">{article.category}</span>
          {article.publishedAt && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <time dateTime={article.publishedAt}>
                {new Date(article.publishedAt).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </time>
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-zeovus-navy leading-tight mb-6">
          {article.title}
        </h1>

        {article.imageUrl && (
          <img
            src={assetUrl(article.imageUrl)}
            alt={article.title}
            className="w-full aspect-[16/9] object-cover border border-zeovus-border mb-8"
          />
        )}

        <p className="text-xl text-zeovus-ink font-medium leading-relaxed mb-6">
          {article.excerpt}
        </p>

        <div className="text-base sm:text-lg text-zeovus-slate leading-relaxed whitespace-pre-line">
          {article.body}
        </div>
      </article>
    </div>
  );
}
