import { useRouteError, Link } from 'react-router';

export function RouteErrorBoundary() {
  const error = useRouteError() as Error | undefined;

  console.error('[RouteErrorBoundary]', error);
  return (
    <div
      role="alert"
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        padding: '4rem 2rem',
        textAlign: 'center',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Page not available</h1>
      <p style={{ color: 'var(--muted-foreground)', maxWidth: 440 }}>
        We couldn't load this page. It may have moved or a temporary connection error occurred.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '0.6rem 1.4rem',
            borderRadius: 9999,
            background: 'linear-gradient(100deg,#0a3f8f,#1a56c0 52%,#1f68dc)',
            color: '#fff',
            fontWeight: 600,
            cursor: 'pointer',
            border: 'none',
          }}
        >
          Reload page
        </button>
        <Link
          to="/bossman"
          style={{
            padding: '0.6rem 1.4rem',
            borderRadius: 9999,
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.15)',
            color: '#fff',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          Admin Dashboard
        </Link>
      </div>
    </div>
  );
}
