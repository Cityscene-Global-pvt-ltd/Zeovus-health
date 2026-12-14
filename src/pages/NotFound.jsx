import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="min-h-[60vh] flex items-center justify-center px-6 py-20 bg-zeovus-stone">
      <div className="max-w-lg w-full bg-white border border-zeovus-border p-10">
        <p className="font-ui text-xs font-bold uppercase tracking-widest text-zeovus-blue mb-3">
          HTTP 404
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-zeovus-navy mb-3">
          Page Not Found
        </h1>
        <p className="text-base text-zeovus-slate leading-relaxed mb-6">
          The requested URL is not available on Zeovus Health. Explore our pharmaceutical product portfolio or contact our export team.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/"
            className="px-5 py-2.5 bg-zeovus-blue hover:bg-zeovus-blue-dark text-white font-ui text-sm font-semibold transition-colors"
          >
            Return Home
          </Link>
          <Link
            to="/contact/"
            className="px-5 py-2.5 border border-zeovus-border text-zeovus-ink hover:bg-zeovus-surface font-ui text-sm font-semibold transition-colors"
          >
            Contact Export Team
          </Link>
        </div>
      </div>
    </section>
  );
}
