import React from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';

export default function ErrorState({ message = 'Unable to load page content.', onRetry }) {
  return (
    <div className="min-h-[55vh] flex items-center justify-center px-6 py-20 bg-zeovus-stone">
      <div className="max-w-lg w-full bg-white border border-zeovus-border p-8">
        <div className="flex items-center gap-3 text-zeovus-brown mb-3">
          <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="font-ui text-xs font-bold uppercase tracking-widest">Service Notice</span>
        </div>
        <h1 className="font-display text-2xl font-bold text-zeovus-ink uppercase tracking-tight mb-3">
          Content Temporarily Unavailable
        </h1>
        <p className="text-zeovus-slate leading-relaxed mb-6">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-zeovus-blue hover:bg-zeovus-blue-dark text-white font-ui text-sm font-semibold transition-colors"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        )}
      </div>
    </div>
  );
}
