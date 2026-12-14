import React from 'react';

export default function LoadingState({ label = 'Loading content...' }) {
  return (
    <div
      className="min-h-[60vh] flex flex-col items-center justify-center px-6 py-24 bg-white"
      role="status"
      aria-live="polite"
    >
      <div className="w-10 h-10 border-2 border-zeovus-border border-t-zeovus-blue rounded-full animate-spin mb-5" aria-hidden="true" />
      <p className="font-ui text-sm font-medium tracking-wide text-zeovus-slate">{label}</p>
    </div>
  );
}
