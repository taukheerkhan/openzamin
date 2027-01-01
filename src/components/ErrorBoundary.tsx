import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-6 text-center">
          <div className="max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8">
            <h1 className="text-xl font-bold text-[var(--ink)]">Something went wrong</h1>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
            >
              Reload OpenZamin
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
