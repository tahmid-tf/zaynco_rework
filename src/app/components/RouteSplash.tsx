import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router';

/*
 * Replays the logo splash from index.html whenever the visitor moves to another page. The
 * first page load is covered by the splash in index.html, so this only reacts to route
 * changes. Styles live with that splash in index.html (.zayn-splash).
 */
const SPLASH_SRC = '/img/zaynco-logo-splash.webp';
const VISIBLE_MS = 1500;
const REDUCED_VISIBLE_MS = 400;
const LEAVE_MS = 650;

type Phase = 'hidden' | 'shown' | 'leaving';

export function RouteSplash() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const [phase, setPhase] = useState<Phase>('hidden');
  const [run, setRun] = useState(0);

  // A layout effect covers the new page before its first paint, so it never flashes.
  useLayoutEffect(() => {
    // Same path (first render, or a hash or query change on this page): nothing to cover.
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visibleMs = reduce ? REDUCED_VISIBLE_MS : VISIBLE_MS;

    setRun((count) => count + 1);
    setPhase('shown');
    root.classList.add('zayn-splash-active');

    const leaveTimer = window.setTimeout(() => {
      setPhase('leaving');
      root.classList.remove('zayn-splash-active');
    }, visibleMs);
    const hideTimer = window.setTimeout(() => setPhase('hidden'), visibleMs + LEAVE_MS);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(hideTimer);
      root.classList.remove('zayn-splash-active');
    };
  }, [pathname]);

  if (phase === 'hidden') return null;

  return createPortal(
    <div
      key={run}
      className={'zayn-splash' + (phase === 'leaving' ? ' is-leaving' : '')}
      aria-hidden="true"
    >
      <div className="zs-inner">
        <div className="zs-logo">
          <img className="zs-mark" src={SPLASH_SRC} alt="" width="512" height="128" />
          <img className="zs-word" src={SPLASH_SRC} alt="" width="512" height="128" />
          <span className="zs-shine" />
        </div>
        <span className="zs-bar" />
      </div>
    </div>,
    document.body,
  );
}
