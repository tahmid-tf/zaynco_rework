import { useMemo } from 'react';
import type { CSSProperties, ReactNode, RefCallback } from 'react';
import './CountryMarquee.css';

export type MarqueeCountry = { name: string; flag?: string };

// Each marquee pass repeats the row until it holds at least this many chips, so short CMS
// lists still span wide screens without a visible gap before the loop restarts.
const MARQUEE_MIN_CHIPS = 12;
const MARQUEE_SECONDS_PER_CHIP = 3.4;

function CountryChip({ country }: { country: MarqueeCountry }) {
  return (
    <li className="home-countries-chip">
      <span className="home-countries-flag">
        {country.flag && (
          <img src={country.flag} loading="lazy" decoding="async" alt="" width="36" height="36" />
        )}
      </span>
      {country.name}
    </li>
  );
}

// One endless row: two identical passes slide left (or right) by exactly one pass width.
function CountryMarqueeRow({
  countries,
  reverse,
}: {
  countries: MarqueeCountry[];
  reverse?: boolean;
}) {
  const repeats = Math.max(1, Math.ceil(MARQUEE_MIN_CHIPS / countries.length));
  const pass = Array.from({ length: repeats }, () => countries).flat();
  return (
    <div
      className="home-countries-row"
      data-direction={reverse ? 'reverse' : undefined}
      style={
        {
          '--marquee-duration': `${pass.length * MARQUEE_SECONDS_PER_CHIP}s`,
        } as CSSProperties
      }
    >
      <div className="home-countries-track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="home-countries-pass">
            {pass.map((country, index) => (
              <CountryChip key={`${country.name}-${index}`} country={country} />
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** Full-width navy "Global Footprint" band with a centred intro and drifting flag rows. */
export function CountryMarquee({
  countries,
  label,
  title,
  titleId,
  titleAs: Title = 'h2',
  intro,
  entranceRef,
}: {
  countries: MarqueeCountry[];
  label: string;
  title: string;
  titleId?: string;
  titleAs?: 'h2' | 'h3';
  intro: ReactNode;
  entranceRef?: RefCallback<HTMLElement>;
}) {
  // Longer lists alternate across two rows that drift in opposite directions.
  const rows = useMemo(
    () =>
      countries.length >= 6
        ? [
            countries.filter((_, index) => index % 2 === 0),
            countries.filter((_, index) => index % 2 === 1),
          ]
        : [countries],
    [countries],
  );

  return (
    <div ref={entranceRef} className="home-countries">
      <div className="home-countries-intro">
        <p className="home-kicker">{label}</p>
        <Title id={titleId} className="home-countries-title">
          {title}
        </Title>
        {intro}
      </div>
      {/* Read once by assistive tech; shown as a static wall when motion is reduced. */}
      <ul className="home-countries-static">
        {countries.map((country) => (
          <CountryChip key={country.name} country={country} />
        ))}
      </ul>
      <div className="home-countries-marquee" aria-hidden="true">
        {rows.map((row, index) => (
          <CountryMarqueeRow key={index} countries={row} reverse={index % 2 === 1} />
        ))}
      </div>
    </div>
  );
}
