import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight } from 'lucide-react';
import { useApiResource } from '../hooks/useApi';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import { assetUrl } from '../utils/url';

export default function News() {
  const { data: articles, loading, error, reload } = useApiResource('/api/public/news');

  useDocumentMeta({
    title: 'News & Export Updates | Zeovus Health',
    description: 'Corporate updates, market supply expansions, and regulatory documentation news from Zeovus Health.',
    canonical: 'https://zeovushealth.com/news/',
  });

  if (loading) {
    return <LoadingState label="Loading news updates..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  return (
    <div className="bg-white">
      <div className="bg-white px-3 sm:px-6 lg:px-8 pt-2">
        <section className="max-w-7xl mx-auto rounded-tl-[28px] sm:rounded-tl-[40px] bg-zeovus-navy text-white py-14 sm:py-16 px-6 sm:px-12">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em]">
            News and export updates
          </h1>
        </section>
      </div>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!articles || articles.length === 0 ? (
          <div className="border border-zeovus-border p-10 bg-zeovus-stone text-zeovus-slate">
            No news articles have been published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <article key={article.id} className="border border-zeovus-border bg-white flex flex-col justify-between">
                <div>
                  {article.imageUrl && (
                    <div className="aspect-[16/9] overflow-hidden bg-zeovus-surface border-b border-zeovus-border">
                      <img src={assetUrl(article.imageUrl)} alt={article.title} loading="lazy" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between text-xs font-ui text-zeovus-muted mb-3">
                      <span className="font-bold uppercase tracking-wider text-zeovus-brown">{article.category}</span>
                      {article.publishedAt && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                          <time dateTime={article.publishedAt}>
                            {new Date(article.publishedAt).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </time>
                        </span>
                      )}
                    </div>
                    <h2 className="font-ui text-lg font-bold text-zeovus-ink leading-snug mb-2">
                      <Link to={`/news/${article.slug}/`} className="hover:text-zeovus-blue">
                        {article.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-zeovus-slate leading-relaxed">{article.excerpt}</p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <Link
                    to={`/news/${article.slug}/`}
                    className="inline-flex items-center gap-1.5 font-ui text-xs font-bold uppercase tracking-wider text-zeovus-blue hover:underline"
                  >
                    <span>Read update</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
