import { motion } from 'motion/react';
import './SegmentedFilter.css';

export type FilterOption = { value: string; label?: string; count?: number };

const PILL_SPRING = { type: 'spring', stiffness: 520, damping: 42, mass: 0.9 } as const;

/**
 * A row of toggle buttons in one rounded control. The blue pill slides to the selected option,
 * and each option can show how many items it holds. Scrolls sideways on narrow screens.
 */
export function SegmentedFilter({
  options,
  value,
  onChange,
  label,
  pillId,
  noun = ['item', 'items'],
}: {
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  /** Unique per page section, so pills in different filters never animate between them. */
  pillId: string;
  noun?: [string, string];
}) {
  return (
    <div className="segmented-filter" role="group" aria-label={label}>
      {options.map((option) => {
        const isActive = option.value === value;
        const text = option.label ?? option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            aria-label={
              option.count === undefined
                ? undefined
                : `${text}, ${option.count} ${option.count === 1 ? noun[0] : noun[1]}`
            }
            onClick={() => onChange(option.value)}
          >
            {isActive && (
              <motion.span
                layoutId={pillId}
                className="segmented-filter-pill"
                transition={PILL_SPRING}
                aria-hidden="true"
              />
            )}
            <span className="segmented-filter-label">{text}</span>
            {option.count !== undefined && (
              <span className="segmented-filter-count">{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
