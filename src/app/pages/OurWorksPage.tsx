import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, RefCallback } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import DOMPurify from 'dompurify';
import {
  ArrowDown,
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  ExternalLink,
  ImageIcon,
  Layers,
  MoveLeft,
  MoveRight,
  Target,
  Trophy,
} from 'lucide-react';
import { SegmentedFilter } from '../components/SegmentedFilter';
import { SEO } from '../components/seo/SEO';
import { useCmsPage } from '../lib/cmsPage';
import { responsiveSrcSet } from '../lib/imageSources';
import { useEntrances } from '../lib/pageMotion';
import { fetchPublicJson } from '../lib/publicData';
import { CtaCard } from '../components/CtaCard';
import './OurWorksPage.css';

type SeoFields = {
  seo_title?: string;
  seo_desc?: string;
  canonical_url?: string;
  og_title?: string;
  og_desc?: string;
  og_image?: string;
  og_image_alt?: string;
  robots?: string;
  focus_keyword?: string;
};

type CaseStudy = {
  id: string;
  category: string;
  title: string;
  client: string;
  tagline: string;
  image: string;
  accent?: string;
  metrics: string[];
  challenge: string;
  solution: string;
  outcomes: string[];
  techUsed: string[];
  canonicalUrl?: string;
} & SeoFields;

type WorkRecord = Omit<CaseStudy, 'metrics' | 'outcomes' | 'techUsed'> & {
  slug?: string;
  metrics_json?: string[] | string | null;
  outcomes_json?: string[] | string | null;
  tech_used_json?: string[] | string | null;
};

type WorksContent = {
  hero?: { label?: string; title_lines?: string[]; subtitle?: string };
  case_studies?: CaseStudy[];
};

type PageData = SeoFields & { content_json?: WorksContent | string };
type WorkCategory = { name: string; slug: string };

const CATEGORY_ORDER = ['web', 'marketing', 'iot', 'mobile', 'branding', 'ui/ux'];
const DEFAULT_HERO_TITLE = ['Digital Solutions Crafted to', 'Perform and Scale'];

const DEFAULT_WORKS: CaseStudy[] = [
  {
    id: 'claris',
    category: 'Web',
    title: 'Claris Financial Analytics Platform',
    client: 'Claris Inc, USA',
    accent: '#8B5CF6',
    image: '/uploads/works/clariss-organic-beauty-portal-png.webp',
    tagline:
      'High-performance trading dashboard rendering millions of data points per second with latency under 100ms.',
    metrics: ['100ms telemetry speed', '99.99% uptime', '+24% user session time'],
    challenge:
      '<p>Claris needed to display real-time transaction logs, predictive analytics charts, and global telemetry data to brokers. The legacy stack choked under heavy data feeds.</p>',
    solution:
      '<p>We engineered a clean React dashboard utilizing WebGL-accelerated chart pipelines and WebSockets streams, backed by a cluster of Node.js telemetry nodes.</p>',
    outcomes: [
      'Optimized canvas rendering to process 10,000 updates/sec at a steady 60fps.',
      'Replaced standard REST polling with unified WebSockets streams.',
      'Achieved a 70% decrease in network data payload size.',
    ],
    techUsed: ['React', 'Node.js', 'WebSockets', 'Recharts', 'AWS Fargate', 'Redis'],
  },
  {
    id: 'smartagro',
    category: 'IoT',
    title: 'SmartAgro Automation System',
    client: 'Agriculture Ministry, LT',
    accent: '#F97316',
    image: '/uploads/works/smart-agro-automation-system-jpg.webp',
    tagline:
      'Automated sensor mesh and monitoring platform built for large-scale agricultural greenhouses.',
    metrics: ['-35% labor costs', '+18% crop yields', '0% telemetry loss'],
    challenge:
      '<p>Monitoring agricultural parameters across remote greenhouses without cellular coverage, while ensuring fail-safe irrigation triggers.</p>',
    solution:
      '<p>Deployed an ESP32-based mesh sensor network transmitting data via local LoRa gateways and MQTT protocols, managed by a centralized React monitoring system.</p>',
    outcomes: [
      'Built custom offline-first firmware with local logging.',
      'Automated drip-irrigation controls, reducing manual errors.',
      'Delivered real-time telemetry dashboards.',
    ],
    techUsed: ['ESP32 Firmware', 'MQTT Broker', 'React', 'Grafana', 'InfluxDB'],
  },
  {
    id: 'turi',
    category: 'Mobile',
    title: 'Turi Travel Companion App',
    client: 'Turi Travel, Vilnius',
    accent: '#00E8FF',
    image: '/uploads/works/orwa-community-management-png.webp',
    tagline:
      'Offline-first mobile application tracking tourist itineraries and routing without internet connectivity.',
    metrics: ['4.8★ app rating', '2M+ itineraries', '-60% crash reports'],
    challenge:
      '<p>Providing tourist routing, point-of-interest suggestions, and custom maps in rural regions where internet connectivity is unavailable.</p>',
    solution:
      '<p>Developed a cross-platform React Native app caching geographic tiles locally using a light SQLite synchronization protocol.</p>',
    outcomes: [
      'Configured automatic tile compression, keeping local map storage under 80MB.',
      'Implemented asynchronous state syncing.',
      'Achieved a 99.9% crash-free session rate.',
    ],
    techUsed: ['React Native', 'Expo', 'SQLite', 'Leaflet Maps', 'Firebase Sync'],
  },
];

function readJson<T>(value: T | string | null | undefined): T | undefined {
  if (typeof value !== 'string') return value ?? undefined;
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}

function readStrings(value: string[] | string | null | undefined): string[] {
  const items = readJson<string[]>(value);
  return Array.isArray(items)
    ? items.filter((item) => typeof item === 'string' && item.trim())
    : [];
}

function categoryOrder(category: string) {
  const index = CATEGORY_ORDER.indexOf(category.toLowerCase());
  return index === -1 ? CATEGORY_ORDER.length : index;
}

const CARD_IMAGE_SIZES = '(max-width: 559px) calc(100vw - 40px), (max-width: 1023px) 46vw, 410px';
const DETAIL_IMAGE_SIZES = '(max-width: 767px) calc(100vw - 40px), 46vw';

function WorkImage({
  src,
  title,
  detail = false,
}: {
  src: string;
  title: string;
  detail?: boolean;
}) {
  const [imageSrc, setImageSrc] = useState(src);

  const handleImageError = () => {
    const optimized = src.replace(
      /^(\/uploads\/works\/[^?#]+)\.(png|jpe?g)(?=[?#]|$)/i,
      (_, base: string, extension: string) => base + '-' + extension.toLowerCase() + '.webp',
    );
    setImageSrc(optimized === imageSrc ? '' : optimized);
  };

  return (
    <div className="works-image">
      {imageSrc ? (
        <img
          src={imageSrc}
          srcSet={responsiveSrcSet(imageSrc, [320, 480, 640, 960])}
          sizes={detail ? DETAIL_IMAGE_SIZES : CARD_IMAGE_SIZES}
          alt={detail ? title : ''}
          loading={detail ? 'eager' : 'lazy'}
          fetchPriority={detail ? 'high' : undefined}
          decoding="async"
          onError={handleImageError}
        />
      ) : (
        <ImageIcon size={36} aria-hidden="true" />
      )}
    </div>
  );
}

function WorkCopy({ text }: { text: string }) {
  if (!text) return null;
  if (text.trimStart().startsWith('<')) {
    return (
      <div className="works-prose" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(text) }} />
    );
  }

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const bulletMarker = /^[-•*]\s*/;
  const paragraphs = lines.filter((line) => !bulletMarker.test(line));
  const bullets = lines.filter((line) => bulletMarker.test(line));

  return (
    <div className="works-prose">
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
      {bullets.length > 0 && (
        <ul>
          {bullets.map((bullet, index) => (
            <li key={index}>{bullet.replace(bulletMarker, '')}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CaseStudyDetail({ study, category }: { study: CaseStudy; category: string }) {
  const entranceRef = useEntrances();
  return (
    <article className="home-wrap works-detail">
      <Link to="/works" className="home-text-link works-back">
        <MoveLeft size={17} aria-hidden="true" /> Back to Case Studies
      </Link>

      <header className="works-detail-hero">
        <div className="works-detail-copy">
          <p className="home-kicker">{category ? category + ' Case Study' : 'Case Study'}</p>
          <h1>{study.title}</h1>
          {study.client && <p className="works-meta">Client: {study.client}</p>}
          {study.tagline && <p className="works-lead">{study.tagline}</p>}
        </div>
        <div className="works-detail-media home-feature-card home-rounded">
          <WorkImage key={study.image} src={study.image} title={study.title} detail />
        </div>
      </header>

      {study.metrics.length > 0 && (
        <ul className="works-impact" aria-label="Project impact" role="list">
          {study.metrics.map((metric, index) => (
            <li
              ref={entranceRef}
              className="home-feature-card home-rounded"
              key={index}
              style={{ '--home-enter-delay': `${Math.min(index, 3) * 70}ms` } as CSSProperties}
            >
              <span className="home-icon-tile" aria-hidden="true">
                <Trophy size={18} />
              </span>
              <span>{metric}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="works-detail-grid">
        <div className="works-detail-narrative">
          {study.challenge && (
            <section ref={entranceRef} aria-labelledby="works-challenge">
              <h2 id="works-challenge">
                <span className="home-icon-tile" aria-hidden="true">
                  <Target size={20} />
                </span>
                The Challenge
              </h2>
              <WorkCopy text={study.challenge} />
            </section>
          )}
          {study.solution && (
            <section ref={entranceRef} aria-labelledby="works-solution">
              <h2 id="works-solution">
                <span className="home-icon-tile" aria-hidden="true">
                  <Layers size={20} />
                </span>
                The Solution
              </h2>
              <WorkCopy text={study.solution} />
            </section>
          )}
        </div>

        {(study.outcomes.length > 0 || study.techUsed.length > 0) && (
          <div className="works-detail-support">
            {study.outcomes.length > 0 && (
              <section
                ref={entranceRef}
                className="home-feature-card home-rounded"
                aria-labelledby="works-outcomes"
              >
                <h2 id="works-outcomes">Key Outcomes</h2>
                <ul className="works-outcomes" role="list">
                  {study.outcomes.map((outcome, index) => (
                    <li key={index}>
                      <Check size={17} aria-hidden="true" />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {study.techUsed.length > 0 && (
              <section
                ref={entranceRef}
                className="home-feature-card home-rounded"
                aria-labelledby="works-technologies"
              >
                <h2 id="works-technologies">Technologies Deployed</h2>
                <ul className="works-tags" role="list">
                  {study.techUsed.map((tech, index) => (
                    <li key={index}>{tech}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>

      <section className="works-cta" aria-labelledby="works-cta-title">
        <CtaCard entranceRef={entranceRef}>
          <h2 id="works-cta-title">Interested in building a similar project?</h2>
          <p className="works-prose cta-card-desc">
            Let's collaborate to architect a secure, high-performance solution tailored to your
            operational scale and objectives.
          </p>
          <div className="home-actions">
            <Link to="/contact" className="home-button home-button-accent">
              Start Your Project{' '}
              <MoveRight className="home-action-arrow" size={17} aria-hidden="true" />
            </Link>
            <a
              href={study.canonicalUrl || 'https://zaynco.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="home-button home-button-outline"
            >
              Visit Live Platform <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>
        </CtaCard>
      </section>
    </article>
  );
}

function StudyCard({
  study,
  category,
  entranceRef,
}: {
  study: CaseStudy;
  category: string;
  entranceRef: RefCallback<HTMLElement>;
}) {
  const titleId = 'work-' + study.id;
  const tags = study.metrics.slice(0, 3);
  return (
    <li ref={entranceRef} className="works-grid-item">
      <Link to={'/works/' + study.id} className="works-card home-rounded" aria-labelledby={titleId}>
        <div className="works-card-media">
          <WorkImage key={study.image} src={study.image} title={study.title} />
          {category && <span className="works-card-category">{category}</span>}
        </div>
        <div className="works-card-content">
          {study.client && (
            <p className="works-card-client">
              <Building2 size={14} aria-hidden="true" />
              {study.client}
            </p>
          )}
          <h2 id={titleId}>{study.title}</h2>
          {study.tagline && <p className="works-summary">{study.tagline}</p>}
          {tags.length > 0 && (
            <ul className="works-card-tags" role="list">
              {tags.map((tag, index) => (
                <li key={index}>{tag}</li>
              ))}
            </ul>
          )}
          <span className="works-card-action">
            View case study
            <span className="works-card-arrow" aria-hidden="true">
              <ArrowUpRight size={16} />
            </span>
          </span>
        </div>
      </Link>
    </li>
  );
}

function GallerySkeleton() {
  return (
    <>
      <p className="sr-only" role="status">
        Loading case studies…
      </p>
      <div className="works-gallery-bar" aria-hidden="true">
        <div className="segmented-filter works-skeleton-bar" />
      </div>
      <ul className="works-grid" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <li key={index} className="works-card works-card-skeleton home-rounded">
            <div className="works-image" />
            <div className="works-card-content">
              <span />
              <span />
              <span />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

// Twelve cards fill whole rows in the three-, two- and one-column grids.
const WORKS_PAGE_SIZE = 12;

export function OurWorksPage() {
  const { slug } = useParams<{ slug: string }>();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All');
  const [visibleCount, setVisibleCount] = useState(WORKS_PAGE_SIZE);
  const gridRef = useRef<HTMLUListElement>(null);
  const focusIndexRef = useRef<number | null>(null);
  const [dbWorks, setDbWorks] = useState<CaseStudy[]>();
  const [backendCats, setBackendCats] = useState<WorkCategory[]>([]);
  const { page: pageData, heroReady } = useCmsPage<PageData>('works');
  const entranceRef = useEntrances();

  useEffect(() => {
    let active = true;
    const reportError = (error: unknown) => {
      if (active) console.error('Failed to load Works content:', error);
    };

    fetchPublicJson<WorkCategory[]>('/api/categories/public/works')
      .then((data) => {
        if (active && Array.isArray(data)) setBackendCats(data);
      })
      .catch(reportError);

    fetchPublicJson<WorkRecord[]>('/api/works')
      .then((data) => {
        if (!active) return;
        setDbWorks(
          Array.isArray(data)
            ? data.map((work) => ({
                ...work,
                id: work.slug || work.id,
                metrics: readStrings(work.metrics_json),
                outcomes: readStrings(work.outcomes_json),
                techUsed: readStrings(work.tech_used_json),
              }))
            : [],
        );
      })
      .catch((error: unknown) => {
        reportError(error);
        if (active) setDbWorks([]);
      });

    return () => {
      active = false;
    };
  }, []);

  const content = readJson<WorksContent>(pageData?.content_json);
  // Without database works, wait for the CMS fallback list (or its timeout) before rendering.
  const isLoading = dbWorks === undefined || (dbWorks.length === 0 && !heroReady);
  const fallback = content?.case_studies;
  const studies = dbWorks?.length ? dbWorks : fallback?.length ? fallback : DEFAULT_WORKS;
  const selectedStudy = slug && !isLoading ? studies.find((study) => study.id === slug) : undefined;

  useEffect(() => {
    if (!slug && !isLoading && hash === '#case-studies') {
      document.getElementById('case-studies')?.scrollIntoView({ behavior: 'instant' });
    }
  }, [hash, isLoading, slug]);

  // After "Show more", move keyboard focus to the first newly shown card.
  useEffect(() => {
    const index = focusIndexRef.current;
    if (index === null) return;
    focusIndexRef.current = null;
    gridRef.current?.children[index]
      ?.querySelector<HTMLElement>('a')
      ?.focus({ preventScroll: true });
  }, [visibleCount]);

  useEffect(() => {
    if (!selectedStudy) return;
    const goBack = (event: KeyboardEvent) => {
      if (!event.defaultPrevented && event.key === 'Escape') navigate('/works');
    };
    window.addEventListener('keydown', goBack);
    return () => window.removeEventListener('keydown', goBack);
  }, [selectedStudy, navigate]);

  const namesBySlug = new Map(backendCats.map(({ name, slug: key }) => [key.toLowerCase(), name]));
  const categoryName = (name: string | null | undefined) => {
    const category = name?.trim() ?? '';
    return namesBySlug.get(category.toLowerCase()) ?? category;
  };
  const categories = Array.from(new Set(studies.map((study) => categoryName(study.category))))
    .filter(Boolean)
    .sort((a, b) => categoryOrder(a) - categoryOrder(b));
  const currentCategory = categories.includes(activeCategory) ? activeCategory : 'All';
  const categoryCounts = new Map<string, number>([['All', studies.length]]);
  for (const study of studies) {
    const name = categoryName(study.category);
    categoryCounts.set(name, (categoryCounts.get(name) ?? 0) + 1);
  }
  const filtered =
    currentCategory === 'All'
      ? studies
      : studies.filter((study) => categoryName(study.category) === currentCategory);
  const visible = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visible.length;
  const changeCategory = (category: string) => {
    setActiveCategory(category);
    setVisibleCount(WORKS_PAGE_SIZE);
  };
  const showMore = () => {
    focusIndexRef.current = visible.length;
    setVisibleCount((count) => count + WORKS_PAGE_SIZE);
  };
  const clientCount = new Set(studies.map((study) => study.client?.trim()).filter(Boolean)).size;
  const heroStats = [
    { value: studies.length, label: 'Case studies' },
    { value: categories.length, label: 'Disciplines' },
    { value: clientCount, label: 'Clients' },
  ].filter((stat) => stat.value > 0);

  const website = 'https://zaynco.com';
  const studySchema = (study: CaseStudy) => ({
    '@type': 'CreativeWork',
    name: study.title,
    creator: { '@type': 'Organization', name: 'Zaynco Solution', url: website },
    description: study.tagline,
    ...(study.focus_keyword ? { keywords: study.focus_keyword } : {}),
  });
  const schema = {
    '@context': 'https://schema.org',
    ...(selectedStudy ? studySchema(selectedStudy) : { '@graph': studies.map(studySchema) }),
  };
  const titleLines = content?.hero?.title_lines?.filter((line) => line.trim());
  const heroLines = titleLines?.length ? titleLines : DEFAULT_HERO_TITLE;
  const metadata = selectedStudy ?? pageData;

  return (
    <div className="zayn-works">
      <SEO
        title={
          metadata?.seo_title ||
          (selectedStudy
            ? selectedStudy.title + ' | Zaynco Case Study'
            : 'Our Works & Case Studies')
        }
        description={
          metadata?.seo_desc ||
          selectedStudy?.tagline ||
          'Explore our portfolio of scalable web applications, native mobile developments, custom IoT integrations, and premium UI/UX case studies.'
        }
        schema={schema}
        canonicalUrl={
          metadata?.canonical_url ||
          (selectedStudy ? website + '/works/' + selectedStudy.id : undefined)
        }
        ogTitle={metadata?.og_title || selectedStudy?.title}
        ogDescription={metadata?.og_desc || selectedStudy?.tagline}
        ogImage={metadata?.og_image || selectedStudy?.image}
        ogImageAlt={metadata?.og_image_alt || selectedStudy?.title}
        robots={metadata?.robots ?? pageData?.robots}
        canonicalPath="/works"
      />

      {slug ? (
        selectedStudy ? (
          <CaseStudyDetail study={selectedStudy} category={categoryName(selectedStudy.category)} />
        ) : (
          <div className="home-wrap works-detail works-state">
            {isLoading ? (
              <p className="works-prose" role="status">
                Loading case study…
              </p>
            ) : (
              <>
                <h1>Case Study Not Found</h1>
                <p className="works-prose">
                  The case study you are looking for does not exist or has been moved.
                </p>
                <Link to="/works" className="home-button home-button-accent">
                  <MoveLeft size={17} aria-hidden="true" /> Back to Works
                </Link>
              </>
            )}
          </div>
        )
      ) : (
        <>
          <header
            className="home-wrap home-centered-hero works-hero"
            data-hero-ready={heroReady ? '' : undefined}
          >
            <p className="home-kicker">{content?.hero?.label || 'Case Studies'}</p>
            <h1>
              {heroLines.map((line, index) => (
                <span key={index}>{line} </span>
              ))}
            </h1>
            <p className="home-centered-hero-copy">
              {content?.hero?.subtitle ||
                'We build tools that solve genuine business problems. Explore our technical portfolios spanning enterprise web systems, native mobile platforms, and IoT hardware installations.'}
            </p>
            <a
              href="#case-studies"
              className="home-button home-button-outline home-centered-hero-link"
            >
              Browse case studies <ArrowDown size={16} aria-hidden="true" />
            </a>
            {!isLoading && heroStats.length > 0 && (
              <dl className="works-hero-stats">
                {heroStats.map((stat) => (
                  <div key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </header>

          <section
            id="case-studies"
            className="home-section works-gallery"
            aria-label="Case studies"
            tabIndex={-1}
          >
            <div className="home-wrap">
              {isLoading ? (
                <GallerySkeleton />
              ) : (
                <>
                  <div ref={entranceRef} className="works-gallery-bar">
                    <SegmentedFilter
                      label="Filter case studies by category"
                      pillId="works-filter-pill"
                      noun={['project', 'projects']}
                      value={currentCategory}
                      onChange={changeCategory}
                      options={['All', ...categories].map((category) => ({
                        value: category,
                        count: categoryCounts.get(category) ?? 0,
                      }))}
                    />
                    <p className="works-count" role="status">
                      {currentCategory === 'All'
                        ? `${filtered.length} projects`
                        : `${filtered.length} of ${studies.length} projects`}
                    </p>
                  </div>

                  {/* Keyed by filter so the new set of cards plays its entrance. */}
                  <ul key={currentCategory} ref={gridRef} className="works-grid" role="list">
                    {visible.map((study) => (
                      <StudyCard
                        key={study.id}
                        study={study}
                        category={categoryName(study.category)}
                        entranceRef={entranceRef}
                      />
                    ))}
                  </ul>

                  {filtered.length > WORKS_PAGE_SIZE && (
                    <div className="works-more">
                      <p className="works-more-progress">
                        Showing {visible.length} of {filtered.length} projects
                        <span className="works-more-track" aria-hidden="true">
                          <span style={{ width: `${(visible.length / filtered.length) * 100}%` }} />
                        </span>
                      </p>
                      {remaining > 0 && (
                        <button
                          type="button"
                          className="home-button works-more-button"
                          onClick={showMore}
                        >
                          Show {Math.min(remaining, WORKS_PAGE_SIZE)} more
                          <ChevronDown size={16} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
