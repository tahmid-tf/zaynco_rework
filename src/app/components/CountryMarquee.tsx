import { useMemo } from 'react';
import type { ReactNode, RefCallback } from 'react';
import { MarqueeRows, splitIntoRows } from './Marquee';
import './CountryMarquee.css';

export type MarqueeCountry = { name: string; flag?: string };

function CountryChip({ country }: { country: MarqueeCountry }) {
  return (
    <span className="home-countries-chip">
      <span className="home-countries-flag">
        {country.flag && (
          <img src={country.flag} loading="lazy" decoding="async" alt="" width="36" height="36" />
        )}
      </span>
      {country.name}
    </span>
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
  const rows = useMemo(() => splitIntoRows(countries, countries.length >= 6 ? 2 : 1), [countries]);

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
      <ul className="marquee-static home-countries-static">
        {countries.map((country) => (
          <li key={country.name}>
            <CountryChip country={country} />
          </li>
        ))}
      </ul>
      <MarqueeRows
        className="home-countries-marquee"
        rows={rows}
        getKey={(country) => country.name}
        renderItem={(country) => <CountryChip country={country} />}
      />
    </div>
  );
}
