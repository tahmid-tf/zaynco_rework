import { useEffect, useState } from 'react';
import type { CSSProperties, RefCallback } from 'react';
import { Link } from 'react-router';
import { ArrowUpRight, Check, Globe2, MoveRight } from 'lucide-react';
import { SERVICES } from '../_shared';
import { SegmentedFilter } from '../components/SegmentedFilter';
import { SEO } from '../components/seo/SEO';
import { useCmsPage } from '../lib/cmsPage';
import { useEntrances } from '../lib/pageMotion';
import { fetchPublicJson } from '../lib/publicData';
import { HIDDEN_SERVICE_SLUG } from '../lib/serviceVisibility';
import { getTechLogo } from './techLogos';
import { CtaCard } from '../components/CtaCard';
import './ServicesPage.css';

const ALL = 'All';
const CATEGORY_BY_SERVICE: Record<string, string> = {
  'web-development': 'Development',
  'mobile-apps': 'Development',
  'digital-marketing': 'Marketing',
  'ux-design': 'Design',
  'iot-solutions': 'Technology',
  branding: 'Design',
  dpp: 'Technology',
  'offshore-staff-augmentation': 'Development',
  'staff-augmentation': 'Development',
};
const STUDIO_SERVICES = new Set([
  'web-development',
  'mobile-apps',
  'digital-marketing',
  'ux-design',
  'branding',
]);
const FALLBACK_ACTIONS = [
  { label: 'Start a Project', url: '/brief' },
  { label: 'View Packages', url: '/products' },
];

type Technology = { name: string; logo?: string };
type ServiceRecord = {
  slug: string;
  title: string;
  tagline?: string;
  short_desc?: string;
  shortDesc?: string;
  category?: string;
  features_json?: string[] | string;
  technologies_json?: (Technology | string)[] | string;
};
type PageContent = {
  hero?: { label?: string; title_lines?: string[]; subtitle?: string };
  filters?: string[];
  cta?: { label?: string; h2?: string; desc?: string; buttons?: { label: string; url: string }[] };
};
type PageRecord = {
  content_json?: PageContent | string;
  seo_title?: string;
  seo_desc?: string;
  canonical_url?: string;
  og_title?: string;
  og_desc?: string;
  og_image?: string;
  og_image_alt?: string;
  robots?: string;
};

function readJson<T>(value: T | string | undefined): T | undefined {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}

function formatService(
  record: ServiceRecord,
  categoryNames: Map<string, string>,
  logos: Map<string, string | undefined>,
) {
  const defaults = SERVICES.find(({ slug }) => slug === record.slug);
  const rawCategory = record.category?.trim() || CATEGORY_BY_SERVICE[record.slug] || 'Development';
  const features = readJson<string[]>(record.features_json);
  const stack = readJson<(Technology | string)[]>(record.technologies_json);
  const technologies = (Array.isArray(stack) ? stack : (defaults?.technologies ?? []))
    .filter(Boolean)
    .map((item) => {
      const tech = typeof item === 'string' ? { name: item } : item;
      return { name: tech.name, logo: tech.logo || logos.get(tech.name?.toLowerCase().trim()) };
    })
    .filter(({ name }) => name?.trim());

  return {
    slug: record.slug,
    title: record.title,
    tagline: record.tagline,
    description: record.short_desc || record.shortDesc,
    category: categoryNames.get(rawCategory.toLowerCase()) || rawCategory,
    Icon: defaults?.icon ?? Globe2,
    studio: STUDIO_SERVICES.has(record.slug),
    features: (Array.isArray(features) ? features : (defaults?.features ?? [])).filter(
      (item) => typeof item === 'string' && item.trim(),
    ),
    technologies,
  };
}

function TechnologyMark({ name, logo, index }: Technology & { index: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <li
      title={name}
      className="services-tech-logo"
      style={{ '--home-stagger': index } as CSSProperties}
    >
      <span className="sr-only">{name}</span>
      <span aria-hidden="true">
        {logo && !failed ? (
          <img
            src={logo}
            alt=""
            width="50"
            height="40"
            loading="lazy"
            onError={() => setFailed(true)}
          />
        ) : (
          getTechLogo(name, '#1a56c0')
        )}
      </span>
    </li>
  );
}

/** Picks a grid shape for a group so no card is left alone on its last row. */
function gridLayout(count: number) {
  if (count <= 1) return 'single';
  if (count === 5) return 'two-three';
  if (count % 3 === 0) return 'thirds';
  return 'halves';
}

function ServiceCards({
  services,
  grouped = false,
  entranceRef,
}: {
  services: ReturnType<typeof formatService>[];
  grouped?: boolean;
  entranceRef: RefCallback<HTMLElement>;
}) {
  const Heading = grouped ? 'h3' : 'h2';
  const layout = gridLayout(services.length);
  return (
    <ul className="services-grid" data-layout={layout} role="list">
      {services.map(
        (
          { slug, title, category, Icon, tagline, description, studio, technologies, features },
          index,
        ) => {
          // Narrow (three-across) cards show one fewer logo so the row never wraps.
          const wide =
            layout === 'single' || layout === 'halves' || (layout === 'two-three' && index < 2);
          const logoLimit = wide ? 5 : 4;
          return (
            <li key={slug} ref={entranceRef} className="services-grid-item">
              <Link
                className="home-feature-card home-rounded services-card"
                to={'/services/' + slug}
                aria-labelledby={'service-' + slug}
              >
                <div className="services-card-top">
                  <span className="home-icon-tile" aria-hidden="true">
                    <Icon size={22} />
                  </span>
                </div>
                <p className="services-category">{category}</p>
                <Heading id={'service-' + slug}>{title}</Heading>
                {tagline && <p className="services-tagline">{tagline}</p>}
                {description && <p className="services-description">{description}</p>}
                {!studio && features.length > 0 && (
                  <ul className="services-features">
                    {features.slice(0, 3).map((feature, index) => (
                      <li key={index}>
                        <span className="services-feature-check" aria-hidden="true">
                          <Check size={12} strokeWidth={2.5} />
                        </span>
                        <span>{feature}</span>
                      </li>
                    ))}
                    {features.length > 3 && (
                      <li className="services-features-more">+{features.length - 3} more</li>
                    )}
                  </ul>
                )}
                {studio && technologies.length > 0 && (
                  <ul className="services-tech" aria-label="Technologies" role="list">
                    {technologies.slice(0, logoLimit).map((tech, techIndex) => (
                      <TechnologyMark
                        key={tech.name + techIndex + tech.logo}
                        {...tech}
                        index={techIndex}
                      />
                    ))}
                    {technologies.length > logoLimit && (
                      <li
                        className="services-tech-logo services-tech-more"
                        aria-label={technologies.length - logoLimit + ' more technologies'}
                        style={{ '--home-stagger': logoLimit } as CSSProperties}
                      >
                        +{technologies.length - logoLimit}
                      </li>
                    )}
                  </ul>
                )}
                <div className="services-card-end">
                  {!studio && technologies.length > 0 && (
                    <p className="services-technology-names">
                      {technologies
                        .slice(0, 3)
                        .map(({ name }) => name)
                        .join(' · ')}
                    </p>
                  )}
                  <span className="services-card-action">
                    <span>
                      Explore<span className="sr-only"> {title}</span> service
                    </span>
                    <span className="services-card-arrow" aria-hidden="true">
                      <ArrowUpRight size={17} />
                    </span>
                  </span>
                </div>
              </Link>
            </li>
          );
        },
      )}
    </ul>
  );
}

export function ServicesPage() {
  const [active, setActive] = useState(ALL);
  const { page: pageData, heroReady } = useCmsPage<PageRecord>('services');
  const entranceRef = useEntrances();
  const [backendCats, setBackendCats] = useState<{ name: string; slug: string }[]>([]);
  const [dbServices, setDbServices] = useState<ServiceRecord[]>([]);
  const [techItems, setTechItems] = useState<Technology[]>([]);

  useEffect(() => {
    let active = true;
    const report = (error: unknown) => {
      if (active) console.error('Failed to load Services content:', error);
    };
    fetchPublicJson<typeof backendCats>('/api/categories/public/services')
      .then((data) => {
        if (active && Array.isArray(data)) setBackendCats(data);
      })
      .catch(report);
    fetchPublicJson<ServiceRecord[]>('/api/services')
      .then((data) => {
        if (active && Array.isArray(data)) setDbServices(data);
      })
      .catch(report);
    fetchPublicJson<Technology[]>('/api/tech-stack')
      .then((data) => {
        if (active && Array.isArray(data)) setTechItems(data);
      })
      .catch(report);
    return () => {
      active = false;
    };
  }, []);

  const content = readJson<PageContent>(pageData?.content_json);
  const categoryNames = new Map(backendCats.map(({ name, slug }) => [slug.toLowerCase(), name]));
  const logos = new Map(
    techItems.filter(({ name }) => name).map(({ name, logo }) => [name.toLowerCase().trim(), logo]),
  );
  const services = (dbServices.length ? dbServices : SERVICES)
    .filter(({ slug }) => slug.toLowerCase() !== HIDDEN_SERVICE_SLUG)
    .map((record) => formatService(record, categoryNames, logos));
  const categoryOrder = backendCats.length
    ? backendCats.map(({ name }) => name)
    : (content?.filters ?? ['Development', 'Marketing', 'Design', 'Technology']);
  const categories = [
    ...new Set(categoryOrder.concat(services.map(({ category }) => category))),
  ].filter(
    (category) => category !== ALL && services.some((service) => service.category === category),
  );
  const currentCategory = categories.includes(active) ? active : ALL;
  const filtered =
    currentCategory === ALL
      ? services
      : services.filter(({ category }) => category === currentCategory);
  const studio = filtered.filter((service) => service.studio);
  const specialists = filtered.filter((service) => !service.studio);
  const sections = [
    {
      id: 'studio-services',
      label: 'Studio',
      title: 'Digital Studio Solutions',
      description:
        'Our flagship engineering and design capabilities to build, brand, and scale your product.',
      items: studio,
    },
    {
      id: 'specialist-services',
      label: 'Specialist',
      title: 'Specialist & Enablement Technologies',
      description:
        'Compliance and industrial engineering solutions to augment teams and operations.',
      items: specialists,
    },
  ];
  const hero = content?.hero;
  const titleLines = hero?.title_lines?.filter((line) => line.trim());
  const heroTitle = titleLines?.length
    ? titleLines
    : ['Everything You Need to', 'Build, Launch & Scale'];
  const cta = content?.cta;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Zaynco Services',
    description:
      'Explore our core software engineering, system architecture, UX/UI, and marketing disciplines.',
    itemListElement: services.map((service, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Service',
        name: service.title,
        description: service.description,
        url: 'https://zaynco.com/services/' + service.slug,
      },
    })),
  };

  return (
    <div className="zayn-services">
      <SEO
        title={pageData?.seo_title || 'Our Services'}
        description={
          pageData?.seo_desc ||
          'We offer eight integrated software engineering and design disciplines: web development, mobile apps, digital marketing, UX design, IoT systems, branding, and staff augmentation.'
        }
        schema={schema}
        canonicalUrl={pageData?.canonical_url}
        canonicalPath="/services"
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />
      <header className="home-wrap services-hero" data-hero-ready={heroReady ? '' : undefined}>
        <p className="home-kicker">{hero?.label || 'Our Services'}</p>
        <h1>
          {heroTitle.map((line, index) => (
            <span key={index}>{line} </span>
          ))}
        </h1>
        <p className="services-description">
          {hero?.subtitle ||
            'Eight specialist disciplines, working as one integrated team to turn ideas into high-performing digital products and measurable business growth.'}
        </p>
      </header>
      <section
        className="home-section home-surface-alt services-catalog"
        aria-label="Service catalog"
      >
        <div className="home-wrap">
          <div ref={entranceRef} className="services-catalog-bar">
            <SegmentedFilter
              label="Filter services by category"
              pillId="services-filter-pill"
              noun={['service', 'services']}
              value={currentCategory}
              onChange={setActive}
              options={[ALL, ...categories].map((category) => ({
                value: category,
                count:
                  category === ALL
                    ? services.length
                    : services.filter((service) => service.category === category).length,
              }))}
            />
            <p role="status" className="services-count">
              {filtered.length} {filtered.length === 1 ? 'service' : 'services'}
            </p>
          </div>
          <div key={currentCategory}>
            {currentCategory === ALL ? (
              sections
                .filter(({ items }) => items.length > 0)
                .map(({ id, label, title, description, items }) => (
                  <section key={id} className="services-group" aria-labelledby={id}>
                    <header ref={entranceRef} className="services-group-heading">
                      <div>
                        <p className="home-kicker">{label}</p>
                        <h2 id={id}>{title}</h2>
                      </div>
                      <div className="services-group-meta">
                        <p className="services-description">{description}</p>
                        <p className="services-group-count">
                          <strong>{items.length}</strong>{' '}
                          {items.length === 1 ? 'service' : 'services'}
                        </p>
                      </div>
                    </header>
                    <ServiceCards services={items} grouped entranceRef={entranceRef} />
                  </section>
                ))
            ) : (
              <ServiceCards services={filtered} entranceRef={entranceRef} />
            )}
          </div>
        </div>
      </section>
      <section className="home-section services-cta" aria-labelledby="services-cta-title">
        <div className="home-wrap">
          <CtaCard entranceRef={entranceRef}>
            <p className="home-kicker">{cta?.label || 'Not sure where to start?'}</p>
            <h2 id="services-cta-title">{cta?.h2 || "Let's talk about your project"}</h2>
            <p className="services-description cta-card-desc">
              {cta?.desc ||
                'Our team will help you identify the right combination of services for your business goals and budget. No obligation.'}
            </p>
            <div className="home-actions">
              {(cta?.buttons ?? FALLBACK_ACTIONS).map(({ label, url }, index) => {
                const className =
                  'home-button ' + (index === 0 ? 'home-button-accent' : 'home-button-outline');
                const text = (
                  <>
                    {label}
                    {index === 0 && (
                      <MoveRight className="home-action-arrow" size={17} aria-hidden="true" />
                    )}
                  </>
                );
                return /^(mailto:|https?:)/i.test(url) ? (
                  <a key={index} href={url} className={className}>
                    {text}
                  </a>
                ) : (
                  <Link key={index} to={url} className={className}>
                    {text}
                  </Link>
                );
              })}
            </div>
          </CtaCard>
        </div>
      </section>
    </div>
  );
}
