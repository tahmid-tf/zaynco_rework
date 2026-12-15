import * as Accordion from '@radix-ui/react-accordion';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, RefCallback } from 'react';
import { useReducedMotion } from 'motion/react';
import { Link, Navigate, useParams } from 'react-router';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  ChevronRight,
  Globe2,
  Info,
  MoveRight,
} from 'lucide-react';
import { SERVICES } from '../_shared';
import { SEO } from '../components/seo/SEO';
import { NotFoundPage } from './NotFoundPage';
import { HIDDEN_SERVICE_SLUG, linksToHiddenService } from '../lib/serviceVisibility';
import { useEntrances, useProcessProgress } from '../lib/pageMotion';
import { fetchPublicJson } from '../lib/publicData';
import { getTechLogo } from './techLogos';
import { CtaCard } from '../components/CtaCard';
import './ServiceDetailPage.css';

type Step = { title: string; desc: string };
type FAQ = { question: string; answer: string };
type Technology = { name: string; logo?: string };
type Fact = { label: string; value: string };
type SideLink = { label: string; url: string; icon?: string };
type StoredList<T> = T[] | string;
type ServiceRecord = {
  title?: string;
  tagline?: string;
  short_desc?: string;
  seo_title?: string;
  seo_desc?: string;
  canonical_url?: string;
  og_title?: string;
  og_desc?: string;
  og_image?: string;
  og_image_alt?: string;
  robots?: string;
  features_json?: StoredList<string>;
  outcomes_json?: StoredList<string>;
  process_json?: StoredList<Step>;
  technologies_json?: StoredList<Technology | string>;
  faqs_json?: StoredList<FAQ>;
  related_slugs_json?: StoredList<string>;
  side_cta_title?: string;
  side_cta_desc?: string;
  side_facts_json?: StoredList<Fact>;
  side_links_json?: StoredList<SideLink>;
};

const SPECIALISTS = new Set([
  'iot-solutions',
  'offshore-staff-augmentation',
  'staff-augmentation',
]);
const DEFAULT_FACTS = [
  { label: 'Experience', value: '8+ years' },
  { label: 'Projects', value: '120+ delivered' },
  { label: 'Support', value: 'Post-launch included' },
  { label: 'Office', value: 'Dhaka · Vilnius' },
];
const DEFAULT_LINKS = [
  { label: 'Our Works', url: '/works', icon: 'works' },
  { label: 'About Us', url: '/about', icon: 'about' },
  { label: 'Our Credentials', url: '/profile', icon: 'profile' },
];

function readList<T>(value?: StoredList<T>): T[] | undefined {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return undefined;
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

// How long the hero waits for the service's own copy before showing the built-in copy.
const HERO_CONTENT_TIMEOUT_MS = 1800;

const stagger = (index: number) => ({ '--home-stagger': Math.min(index, 14) }) as CSSProperties;

function DetailHeading({
  id,
  label,
  title,
  entranceRef,
}: {
  id: string;
  label: string;
  title: string;
  entranceRef: RefCallback<HTMLElement>;
}) {
  return (
    <header ref={entranceRef} className="detail-heading">
      <p className="home-kicker">{label}</p>
      <h2 id={id}>{title}</h2>
    </header>
  );
}

function TechBadge({ name, logo, index }: Technology & { index: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <li className="home-feature-card home-rounded detail-tech" style={stagger(index)}>
      <span className="detail-tech-mark" aria-hidden="true">
        {logo && !failed ? (
          <img
            src={logo}
            alt=""
            width="48"
            height="32"
            loading="lazy"
            onError={() => setFailed(true)}
          />
        ) : (
          getTechLogo(name, '#1a56c0')
        )}
      </span>
      <span>{name}</span>
    </li>
  );
}

function SideLinkIcon({ icon, url }: SideLink) {
  const Icon =
    icon === 'about' || url.includes('/about')
      ? Info
      : icon === 'profile' || url.includes('/profile')
        ? Award
        : Briefcase;
  return <Icon size={16} aria-hidden="true" />;
}

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  if (!slug) return <Navigate to="/services" replace />;
  if (slug.toLowerCase() === HIDDEN_SERVICE_SLUG) return <NotFoundPage />;
  // Keyed by service, so moving to a related service starts its page and entrances afresh.
  return <ServiceDetail key={slug} slug={slug} />;
}

function ServiceDetail({ slug }: { slug: string }) {
  const [record, setRecord] = useState<{ data: ServiceRecord | null }>();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [techItems, setTechItems] = useState<Technology[]>([]);
  const [timedOut, setTimedOut] = useState(false);
  const entranceRef = useEntrances();
  const processRef = useRef<HTMLOListElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const processSteps = (() => {
    const fromDb = readList(record?.data?.process_json);
    return (fromDb ?? SERVICES.find((service) => service.slug === slug)?.process ?? []).length;
  })();
  useProcessProgress(processRef, !prefersReducedMotion, processSteps);

  useEffect(() => {
    let active = true;
    const report = (error: unknown) => {
      if (active) console.error('Failed to load service information:', error);
    };
    fetchPublicJson<Technology[]>('/api/tech-stack')
      .then((data) => {
        if (active && Array.isArray(data)) setTechItems(data);
      })
      .catch(report);
    fetchPublicJson<Record<string, string>>('/api/settings')
      .then((data) => {
        if (active) setSettings(data);
      })
      .catch(report);
    fetchPublicJson<ServiceRecord>('/api/services/' + encodeURIComponent(slug))
      .then((data) => {
        if (active) setRecord({ data });
      })
      .catch(() => {
        if (active) setRecord({ data: null });
      });
    const fallback = window.setTimeout(() => setTimedOut(true), HERO_CONTENT_TIMEOUT_MS);
    return () => {
      active = false;
      window.clearTimeout(fallback);
    };
  }, [slug]);

  const defaults = SERVICES.find((service) => service.slug === slug);
  const db = record?.data ?? undefined;
  const heroReady = record !== undefined || timedOut;
  if (!db && !defaults) {
    return record ? (
      <Navigate to="/services" replace />
    ) : (
      <div className="home-wrap zayn-services zayn-service-detail detail-loading">
        <p role="status">Loading service…</p>
      </div>
    );
  }

  const title = db?.title || defaults?.title || '';
  const description = db?.short_desc || defaults?.shortDesc || '';
  const tagline = db?.tagline || defaults?.tagline;
  const Icon = defaults?.icon ?? Globe2;
  const features = readList(db?.features_json) ?? defaults?.features ?? [];
  const outcomes = readList(db?.outcomes_json) ?? defaults?.outcomes ?? [];
  const steps = readList(db?.process_json) ?? defaults?.process ?? [];
  const faqs = (readList(db?.faqs_json) ?? []).slice(0, 5);
  const logoByName = new Map(
    techItems.filter(({ name }) => name).map(({ name, logo }) => [name.toLowerCase().trim(), logo]),
  );
  const tech = (readList(db?.technologies_json) ?? defaults?.technologies ?? [])
    .map((item) => (typeof item === 'string' ? { name: item } : item))
    .filter((item) => item?.name?.trim())
    .map(({ name, logo }) => ({ name, logo: logo || logoByName.get(name.toLowerCase().trim()) }));
  const related = (readList(db?.related_slugs_json) ?? defaults?.relatedSlugs ?? [])
    .map((slug) => SERVICES.find((service) => service.slug === slug))
    .filter((item) => item !== undefined);
  const facts =
    readList(db?.side_facts_json) ??
    readList<Fact>(settings.service_side_facts_json) ??
    DEFAULT_FACTS;
  const sideLinks = (
    readList(db?.side_links_json) ??
    readList<SideLink>(settings.service_side_links_json) ??
    DEFAULT_LINKS
  ).filter(({ url }) => !linksToHiddenService(url));
  const phone = settings.service_side_cta_phone || '+880 1701-754390';
  const contactTitle = db?.side_cta_title || settings.service_side_cta_title;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': 'https://zaynco.com/services/' + slug + '/#breadcrumb',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Services',
            item: 'https://zaynco.com/services',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: title,
            item: 'https://zaynco.com/services/' + slug,
          },
        ],
      },
      {
        '@type': 'Service',
        name: title,
        description,
        provider: { '@type': 'Organization', name: 'Zaynco', url: 'https://zaynco.com' },
      },
      ...(!faqs.length
        ? []
        : [
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map(({ question, answer }) => ({
                '@type': 'Question',
                name: question,
                acceptedAnswer: { '@type': 'Answer', text: answer },
              })),
            },
          ]),
    ],
  };

  return (
    <div className="zayn-services zayn-service-detail">
      <SEO
        title={db?.seo_title || title + ' - Services'}
        description={db?.seo_desc || description}
        schema={schema}
        canonicalUrl={db?.canonical_url}
        canonicalPath={'/services/' + slug}
        ogTitle={db?.og_title}
        ogDescription={db?.og_desc}
        ogImage={db?.og_image}
        ogImageAlt={db?.og_image_alt}
        robots={db?.robots}
      />
      <header className="home-wrap detail-hero" data-hero-ready={heroReady ? '' : undefined}>
        <nav className="detail-breadcrumb" aria-label="Breadcrumb">
          <Link to="/services">Services</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{title}</span>
        </nav>
        <div className="detail-hero-copy">
          <p className="home-kicker">Zaynco Services</p>
          <h1>{title}</h1>
          {tagline && <p className="detail-tagline">{tagline}</p>}
          {description && <p className="detail-copy detail-intro">{description}</p>}
        </div>
        {outcomes.length > 0 && (
          <div className="home-feature-card home-rounded detail-outcomes">
            <div className="detail-outcomes-heading">
              <span className="home-icon-tile" aria-hidden="true">
                <Icon size={22} />
              </span>
              <p id="detail-outcomes-title">What to expect</p>
            </div>
            <ul aria-labelledby="detail-outcomes-title" role="list">
              {outcomes.map((outcome, index) => (
                <li key={index} style={stagger(index)}>
                  <span className="detail-outcome-top" aria-hidden="true">
                    <span className="detail-outcome-index">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="detail-outcome-rule" />
                    <span className="detail-check">
                      <Check size={13} strokeWidth={2.5} />
                    </span>
                  </span>
                  <span className="detail-outcome-text">{outcome}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      <div className="home-section home-surface-alt detail-body">
        <div className="home-wrap detail-body-grid">
          <div className="detail-sections">
            {features.length > 0 && (
              <section aria-labelledby="detail-capabilities">
                <DetailHeading
                  id="detail-capabilities"
                  entranceRef={entranceRef}
                  label="What’s Included"
                  title="Service Capabilities"
                />
                <ul className="detail-feature-grid" role="list">
                  {features.map((feature, index) => (
                    <li
                      key={index}
                      ref={entranceRef}
                      className="home-feature-card home-rounded detail-feature"
                    >
                      <span className="detail-check" aria-hidden="true">
                        <Check size={14} />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {steps.length > 0 && (
              <section aria-labelledby="detail-process">
                <DetailHeading
                  id="detail-process"
                  entranceRef={entranceRef}
                  label="How It Works"
                  title={'Our ' + title + ' Process'}
                />
                <ol ref={processRef} className="home-process-list detail-process" role="list">
                  {steps.map((step, index) => (
                    <li key={index} ref={entranceRef}>
                      <span className="home-icon-tile home-process-marker" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="home-process-card">
                        <h3>{step.title}</h3>
                        <p>{step.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {tech.length > 0 && (
              <section aria-labelledby="detail-tools">
                <DetailHeading
                  id="detail-tools"
                  label="Technology Stack"
                  title="Tools We Use"
                  entranceRef={entranceRef}
                />
                <ul ref={entranceRef} className="detail-tech-list" role="list">
                  {tech.map((item, index) => (
                    <TechBadge key={item.name + index + item.logo} {...item} index={index} />
                  ))}
                </ul>
              </section>
            )}
            {faqs.length > 0 && (
              <section aria-labelledby="detail-faq">
                <DetailHeading
                  id="detail-faq"
                  label="FAQ"
                  title="Frequently Asked Questions"
                  entranceRef={entranceRef}
                />
                <Accordion.Root
                  ref={entranceRef}
                  type="single"
                  collapsible
                  className="home-principles detail-faq"
                >
                  {faqs.map(({ question, answer }, index) => (
                    <Accordion.Item key={index} value={String(index)} className="home-principle">
                      <Accordion.Header asChild>
                        <h3>
                          <Accordion.Trigger className="home-principle-trigger">
                            <span>{question}</span>
                            <span className="home-principle-icon" aria-hidden="true" />
                          </Accordion.Trigger>
                        </h3>
                      </Accordion.Header>
                      <Accordion.Content className="home-principle-content">
                        <p>{answer}</p>
                      </Accordion.Content>
                    </Accordion.Item>
                  ))}
                </Accordion.Root>
              </section>
            )}
          </div>
          <aside className="detail-sidebar" aria-label="Service information and contact">
            <section
              ref={entranceRef}
              className="home-feature-card home-rounded detail-side-card"
              aria-labelledby="detail-side-contact"
            >
              <p className="home-kicker" id="detail-side-contact">
                {settings.service_side_cta_label || 'Ready to get started?'}
              </p>
              {contactTitle && <h2>{contactTitle}</h2>}
              <p className="detail-copy">
                {db?.side_cta_desc ||
                  settings.service_side_cta_desc ||
                  "Tell us what you're working on — no obligation, no sales pressure, just a real answer from a real person."}
              </p>
              <div className="detail-side-actions">
                {SPECIALISTS.has(slug) ? (
                  <a href="mailto:hello@zaynco.com" className="home-button home-button-accent">
                    Contact Us{' '}
                    <MoveRight size={16} className="home-action-arrow" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    to={settings.service_side_cta_url || '/brief'}
                    className="home-button home-button-accent"
                  >
                    {settings.service_side_cta_btn || 'Get Started'}{' '}
                    <MoveRight size={16} className="home-action-arrow" aria-hidden="true" />
                  </Link>
                )}
                <a
                  href={'tel:' + phone.replace(/\s+/g, '')}
                  className="home-button home-button-outline"
                >
                  {phone}
                </a>
              </div>
            </section>
            {facts.length > 0 && (
              <section
                ref={entranceRef}
                className="home-feature-card home-rounded detail-side-card"
                aria-labelledby="detail-side-facts"
              >
                <h2 id="detail-side-facts">{settings.service_side_facts_title || 'Quick Facts'}</h2>
                <dl className="detail-facts">
                  {facts.map(({ label, value }, index) => (
                    <div key={index}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {sideLinks.length > 0 && (
              <section
                ref={entranceRef}
                className="home-feature-card home-rounded detail-side-card"
                aria-labelledby="detail-side-links"
              >
                <h2 id="detail-side-links">
                  {settings.service_side_links_title || 'Explore & Credentials'}
                </h2>
                <ul className="detail-side-links" role="list">
                  {sideLinks.map((item, index) => (
                    <li key={index}>
                      <Link to={item.url} className="home-button home-button-outline">
                        <SideLinkIcon {...item} />
                        <span>{item.label}</span>
                        <MoveRight size={14} className="home-action-arrow" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>

      {related.length > 0 && (
        <section className="home-section" aria-labelledby="detail-related">
          <div className="home-wrap">
            <DetailHeading
              id="detail-related"
              label="Explore More"
              title="Related Services"
              entranceRef={entranceRef}
            />
            <ul className="detail-related" role="list">
              {related.map(({ slug, title, icon: RelatedIcon }) => (
                <li key={slug} ref={entranceRef}>
                  <Link
                    className="home-feature-card home-rounded detail-related-card"
                    to={'/services/' + slug}
                    aria-labelledby={'related-' + slug}
                  >
                    <span className="home-icon-tile" aria-hidden="true">
                      <RelatedIcon size={20} />
                    </span>
                    <h3 id={'related-' + slug}>{title}</h3>
                    <span className="detail-related-action">
                      View service
                      <span className="detail-related-arrow" aria-hidden="true">
                        <ArrowUpRight size={16} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <section className="home-section detail-cta" aria-labelledby="detail-cta-title">
        <div className="home-wrap">
          <CtaCard entranceRef={entranceRef}>
            <h2 id="detail-cta-title">Ready to get started with {title}?</h2>
            <p className="detail-copy cta-card-desc">We’ll respond within one business day.</p>
            <div className="home-actions">
              <a href="mailto:hello@zaynco.com" className="home-button home-button-accent">
                Get a Quote <MoveRight size={17} className="home-action-arrow" aria-hidden="true" />
              </a>
              <Link to="/services" className="home-button home-button-outline">
                All Services
              </Link>
            </div>
          </CtaCard>
        </div>
      </section>
    </div>
  );
}
