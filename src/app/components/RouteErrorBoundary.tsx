import { useRouteError, Link } from 'react-router';

export function RouteErrorBoundary() {
  const error = useRouteError() as Error | undefined;

  console.error(error);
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
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <h1 style={{ fontSize: '1.75rem' }}>Page not available</h1>
      <p style={{ color: 'var(--muted-foreground)', maxWidth: 440 }}>
        We couldn't load this page. It may have moved or a temporary error occurred.
      </p>
      <Link
        to="/"
        style={{
          padding: '0.6rem 1.4rem',
          borderRadius: 9999,
          background: 'linear-gradient(135deg,#2776ea,#00317a)',
          color: '#fff',
        }}
      >
        Back to home
      </Link>
    </div>
  );
}
