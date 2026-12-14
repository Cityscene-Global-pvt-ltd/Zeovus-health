import React from 'react';
import { RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-6 py-20 bg-zeovus-stone">
          <div className="max-w-lg w-full bg-white border border-zeovus-border p-8 space-y-4">
            <h1 className="text-2xl font-bold text-zeovus-navy">Unable to display this view</h1>
            <p className="text-sm text-zeovus-slate">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-zeovus-blue text-white text-sm font-semibold"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Reload page</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
