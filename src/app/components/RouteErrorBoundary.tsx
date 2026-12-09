import { useRouteError, Link, useLocation } from 'react-router';
import { AlertTriangle, ArrowLeft, RotateCw } from 'lucide-react';
import './RouteErrorBoundary.css';

export function RouteErrorBoundary() {
  const error = useRouteError() as Error | undefined;
  const { pathname } = useLocation();
  const inAdmin = pathname.startsWith('/bossman');

  console.error('[RouteErrorBoundary]', error);
  return (
    <main className="route-error" role="alert">
      <div className="route-error-card">
        <span className="route-error-icon" aria-hidden="true">
          <AlertTriangle size={26} strokeWidth={1.75} />
        </span>
        <p className="route-error-kicker">Something went wrong</p>
        <h1>Page not available</h1>
        <p className="route-error-copy">
          We couldn't load this page. It may have moved, or a temporary connection error occurred.
        </p>
        <div className="route-error-actions">
          <button
            type="button"
            className="route-error-btn route-error-btn--primary"
            onClick={() => window.location.reload()}
          >
            <RotateCw size={16} aria-hidden="true" />
            Reload page
          </button>
          <Link
            to={inAdmin ? '/bossman' : '/'}
            className="route-error-btn route-error-btn--outline"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {inAdmin ? 'Admin dashboard' : 'Back to homepage'}
          </Link>
        </div>
      </div>
    </main>
  );
}
