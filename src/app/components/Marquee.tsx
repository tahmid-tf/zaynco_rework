import type { CSSProperties, ReactNode } from 'react';
import './Marquee.css';

/** Splits a list into `count` rows by alternating items, so neighbours land in different rows. */
export function splitIntoRows<T>(items: T[], count: number): T[][] {
  const rows = Math.max(1, Math.min(count, items.length));
  return Array.from({ length: rows }, (_, row) => items.filter((_, index) => index % rows === row));
}

/**
 * Endless horizontal rows that drift in alternating directions. Each row holds two identical
 * passes and slides by exactly one pass width. A pass repeats its items until it holds at least
 * `minPerPass` of them, so short lists still span wide screens. The rows are decorative
 * (aria-hidden); pair them with a `marquee-static` list for assistive tech and reduced motion.
 */
export function MarqueeRows<T>({
  rows,
  renderItem,
  getKey,
  minPerPass = 12,
  secondsPerItem = 3.4,
  className = '',
}: {
  rows: T[][];
  renderItem: (item: T) => ReactNode;
  getKey: (item: T) => string;
  minPerPass?: number;
  secondsPerItem?: number;
  className?: string;
}) {
  return (
    <div className={('marquee ' + className).trim()} aria-hidden="true">
      {rows.map((row, rowIndex) => {
        if (!row.length) return null;
        const repeats = Math.max(1, Math.ceil(minPerPass / row.length));
        const pass = Array.from({ length: repeats }, () => row).flat();
        return (
          <div
            key={rowIndex}
            className="marquee-row"
            data-direction={rowIndex % 2 === 1 ? 'reverse' : undefined}
            style={{ '--marquee-duration': `${pass.length * secondsPerItem}s` } as CSSProperties}
          >
            <div className="marquee-track">
              {[0, 1].map((copy) => (
                <ul key={copy} className="marquee-pass">
                  {pass.map((item, index) => (
                    <li key={`${getKey(item)}-${index}`}>{renderItem(item)}</li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
