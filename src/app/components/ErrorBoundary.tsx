import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onError?: (error: Error, info: React.ErrorInfo) => void;
}
interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Sentry/telemetry hook wired in Task 1.9
    this.props.onError?.(error, info);

    console.error('Unhandled render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            padding: '2rem',
            textAlign: 'center',
            fontFamily: "'DM Sans', sans-serif",
            background: 'var(--background, #06080F)',
            color: 'var(--foreground, #E8EEFF)',
          }}
        >
          <h1 style={{ fontSize: '1.5rem' }}>Something went wrong</h1>
          <p style={{ color: 'var(--muted-foreground, #7B8CC4)', maxWidth: 420 }}>
            An unexpected error occurred. Try reloading the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: 9999,
              border: '1px solid rgba(39,118,234,0.5)',
              background: 'linear-gradient(135deg,#2776ea,#00317a)',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            Reload
          </button>
          <a href="/" style={{ color: 'var(--muted-foreground, #7B8CC4)' }}>
            Go to homepage
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}
