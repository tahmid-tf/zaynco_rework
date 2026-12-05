import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { RefCallback, RefObject } from 'react';
import { useReducedMotion } from 'motion/react';

// Roughly when a hero's copy entrance settles; counters and media start after it.
export const ENTRANCE_SETTLE_MS = 650;

/**
 * Returns a ref callback that marks each element with `data-home-entered` the first time it
 * reaches the viewport. The CSS entrance keyframes key off that attribute.
 */
export function useEntrances(): RefCallback<HTMLElement> {
  const targets = useRef(new Set<HTMLElement>());
  const observer = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const entranceObserver = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting || !(target instanceof HTMLElement)) continue;
          target.dataset.homeEntered = '';
          entranceObserver.unobserve(target);
        }
      },
      { rootMargin: '0px 0px 16px 0px' },
    );
    observer.current = entranceObserver;
    for (const target of targets.current) {
      if (!target.hasAttribute('data-home-entered')) entranceObserver.observe(target);
    }

    return () => {
      entranceObserver.disconnect();
      observer.current = null;
    };
  }, []);

  return useCallback((node) => {
    if (!node) return;
    targets.current.add(node);
    if (!node.hasAttribute('data-home-entered')) observer.current?.observe(node);
    return () => {
      targets.current.delete(node);
      observer.current?.unobserve(node);
    };
  }, []);
}

export type CountUpItem = {
  label: string;
  /** Numeric target; when missing the value is shown as-is without counting. */
  end?: number;
  prefix?: string;
  suffix?: string;
  /** Text shown when the value can't be animated. */
  text?: string;
};

const STAT_COUNT_MS = 1700;
const STAT_STAGGER_MS = 120;

function getDecimals(end: number) {
  return String(end).split('.')[1]?.length ?? 0;
}

function easeOutQuart(progress: number) {
  return 1 - Math.pow(1 - progress, 4);
}

function finalText({ end, prefix = '', suffix = '', text }: CountUpItem) {
  return end === undefined ? (text ?? '') : prefix + end + suffix;
}

/** Splits values like "100%", "50+", "$2.5M" or "2018" into a countable number and affixes. */
export function parseCountUpValue(value: string | number, label: string): CountUpItem {
  if (typeof value === 'number') return { label, end: value };
  const match = /^(\D*?)(\d+(?:\.\d+)?)(\D*)$/.exec(value.trim());
  if (!match) return { label, text: value };
  const [, prefix, digits, suffix] = match;
  // Years read oddly when they count up from zero, so they stay static.
  if (!prefix && !suffix && /^(19|20)\d\d$/.test(digits)) return { label, text: value };
  return { label, end: Number(digits), prefix, suffix };
}

/**
 * A stat list whose numbers count up once when it scrolls into view (after `delayMs`).
 * Screen readers get the final values; reduced motion shows them immediately.
 */
export function CountUpStats({
  stats,
  entranceRef,
  start,
  className = 'home-stats',
  delayMs = ENTRANCE_SETTLE_MS,
}: {
  stats: CountUpItem[];
  entranceRef?: RefCallback<HTMLElement>;
  start: boolean;
  className?: string;
  delayMs?: number;
}) {
  const listRef = useRef<HTMLDListElement | null>(null);
  const played = useRef(false);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const signature = stats.map(finalText).join('|');

  const setListRef = useCallback(
    (node: HTMLDListElement | null) => {
      listRef.current = node;
      return entranceRef?.(node);
    },
    [entranceRef],
  );

  // The counters have no React children, so React never overwrites the frames written here.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const counters = [...list.querySelectorAll<HTMLElement>('[data-stat-end]')].map((node) => {
      const end = Number(node.dataset.statEnd);
      return {
        node,
        end,
        decimals: getDecimals(end),
        prefix: node.dataset.statPrefix ?? '',
        suffix: node.dataset.statSuffix ?? '',
      };
    });
    const write = (progress: (index: number) => number) => {
      counters.forEach(({ node, end, decimals, prefix, suffix }, index) => {
        node.textContent = prefix + (end * progress(index)).toFixed(decimals) + suffix;
      });
    };
    const showFinal = () => write(() => 1);
    const animatable = counters.every(({ end }) => Number.isFinite(end) && end >= 0);
    if (
      prefersReducedMotion ||
      played.current ||
      !animatable ||
      !('IntersectionObserver' in window)
    ) {
      showFinal();
      return;
    }

    write(() => 0);
    if (!start) return;
    let frame = 0;
    let delay = 0;
    let startedAt = 0;
    const tick = (now: number) => {
      startedAt ||= now;
      let running = false;
      write((index) => {
        const elapsed = now - startedAt - index * STAT_STAGGER_MS;
        const progress = Math.min(1, Math.max(0, elapsed / STAT_COUNT_MS));
        if (progress < 1) running = true;
        return easeOutQuart(progress);
      });
      frame = running ? window.requestAnimationFrame(tick) : 0;
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        played.current = true;
        delay = window.setTimeout(() => {
          frame = window.requestAnimationFrame(tick);
        }, delayMs);
      },
      { threshold: 0.45 },
    );
    observer.observe(list);

    return () => {
      observer.disconnect();
      window.clearTimeout(delay);
      if (frame) window.cancelAnimationFrame(frame);
      if (played.current) showFinal();
    };
  }, [prefersReducedMotion, signature, start, delayMs]);

  return (
    <dl ref={setListRef} className={className}>
      {stats.map((item, index) => {
        const value = finalText(item);
        return (
          <div key={item.label + index}>
            <dt>{item.label}</dt>
            <dd>
              {item.end === undefined ? (
                value
              ) : (
                <>
                  <span className="home-stat-value" aria-hidden="true">
                    <span className="home-stat-sizer">{value}</span>
                    <span
                      className="home-stat-count"
                      data-stat-end={item.end}
                      data-stat-prefix={item.prefix ?? ''}
                      data-stat-suffix={item.suffix ?? ''}
                    />
                  </span>
                  <span className="sr-only">{value}</span>
                </>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

// Fills the process connectors and highlights each marker as the reading line passes it.
export function useProcessProgress(
  listRef: RefObject<HTMLOListElement | null>,
  enabled: boolean,
  stepCount: number,
) {
  useEffect(() => {
    const list = listRef.current;
    if (!list || !enabled || stepCount === 0) return;
    const items = [...list.children].filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    let frame = 0;

    const update = () => {
      frame = 0;
      const readingLine = window.innerHeight * 0.62;
      const centers = items.map((item) => {
        const rect = (item.querySelector('.home-process-marker') ?? item).getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      items.forEach((item, index) => {
        const center = centers[index];
        const next = centers[index + 1];
        item.toggleAttribute('data-process-reached', readingLine >= center);
        if (next === undefined || next <= center) return;
        const fill = Math.min(1, Math.max(0, (readingLine - center) / (next - center)));
        item.style.setProperty('--process-fill', fill.toFixed(4));
      });
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    let listening = false;
    const listen = (shouldListen: boolean) => {
      if (shouldListen === listening) return;
      listening = shouldListen;
      if (shouldListen) {
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
      } else {
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
      }
    };

    // Only measure while the timeline is near the viewport; one last update on the way out
    // leaves the connectors fully filled or empty.
    const visibility = new IntersectionObserver(
      ([entry]) => {
        listen(Boolean(entry?.isIntersecting));
        schedule();
      },
      { rootMargin: '25% 0px' },
    );
    list.dataset.processProgress = '';
    visibility.observe(list);

    return () => {
      visibility.disconnect();
      listen(false);
      if (frame) window.cancelAnimationFrame(frame);
      delete list.dataset.processProgress;
      for (const item of items) {
        item.removeAttribute('data-process-reached');
        item.style.removeProperty('--process-fill');
      }
    };
  }, [listRef, enabled, stepCount]);
}

/**
 * Draws the homepage process track between the first and last step markers, in whichever
 * direction the steps are laid out, and fills it as the reader scrolls through the steps.
 * Without motion the track stays fully filled and every step reads as reached.
 */
export function useProcessTrack(
  listRef: RefObject<HTMLOListElement | null>,
  animate: boolean,
  stepCount: number,
) {
  useEffect(() => {
    const list = listRef.current;
    if (!list || stepCount === 0) return;
    const items = [...list.children].filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    let frame = 0;
    let stops: number[] = [];
    let horizontal = false;
    let startY = 0;
    let length = 0;

    const measure = () => {
      const box = list.getBoundingClientRect();
      const centers = items.map((item) => {
        const rect = (item.querySelector('.home-step-marker') ?? item).getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2 - box.left,
          y: rect.top + rect.height / 2 - box.top,
        };
      });
      const first = centers[0];
      const last = centers[centers.length - 1];
      if (!first || !last) return;
      horizontal = Math.abs(last.y - first.y) < 1 && last.x > first.x;
      startY = first.y;
      length = Math.max(0, horizontal ? last.x - first.x : last.y - first.y);
      stops = centers.map((center) =>
        length ? (horizontal ? center.x - first.x : center.y - first.y) / length : 0,
      );
      list.style.setProperty('--track-x', first.x.toFixed(1) + 'px');
      list.style.setProperty('--track-y', first.y.toFixed(1) + 'px');
      list.style.setProperty('--track-length', length.toFixed(1) + 'px');
      list.toggleAttribute('data-process-horizontal', horizontal);
      list.dataset.processTrack = '';
    };

    const update = () => {
      frame = 0;
      const top = list.getBoundingClientRect().top + startY;
      const readingLine = window.innerHeight * 0.62;
      // Side by side, the steps fill over the first part of the panel's height; stacked, the
      // fill follows the reading line from marker to marker.
      const span = horizontal ? Math.max(1, (list.offsetHeight - startY) * 0.7) : length || 1;
      const progress = Math.min(1, Math.max(0, (readingLine - top) / span));
      list.style.setProperty('--process-progress', progress.toFixed(4));
      items.forEach((item, index) =>
        item.toggleAttribute('data-process-reached', progress >= (stops[index] ?? 0) - 0.001),
      );
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const resize = new ResizeObserver(() => {
      measure();
      if (animate) schedule();
    });
    resize.observe(list);
    measure();
    if (!animate) {
      return () => {
        resize.disconnect();
        delete list.dataset.processTrack;
      };
    }

    let listening = false;
    const listen = (shouldListen: boolean) => {
      if (shouldListen === listening) return;
      listening = shouldListen;
      if (shouldListen) window.addEventListener('scroll', schedule, { passive: true });
      else window.removeEventListener('scroll', schedule);
    };
    const visibility = new IntersectionObserver(
      ([entry]) => {
        listen(Boolean(entry?.isIntersecting));
        schedule();
      },
      { rootMargin: '25% 0px' },
    );
    list.dataset.processProgress = '';
    visibility.observe(list);
    schedule();

    return () => {
      resize.disconnect();
      visibility.disconnect();
      listen(false);
      if (frame) window.cancelAnimationFrame(frame);
      delete list.dataset.processTrack;
      delete list.dataset.processProgress;
      list.style.removeProperty('--process-progress');
      for (const item of items) item.removeAttribute('data-process-reached');
    };
  }, [listRef, animate, stepCount]);
}
