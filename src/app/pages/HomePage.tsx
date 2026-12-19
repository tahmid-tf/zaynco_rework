import { memo, startTransition, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import DOMPurify from 'dompurify';
import { useCmsPage } from '../lib/cmsPage';
import { fetchPublicJson } from '../lib/publicData';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, MoveLeft, MoveRight } from 'lucide-react';
import { Link } from 'react-router';
import { SEO, SERVICES } from '../_shared';
import { useLeadDrawer } from '../components/LeadDrawer';
import { Turnstile } from '../components/Turnstile';
import { useLeadSubmit } from '../lib/useLeadSubmit';
import { getTechLogo } from './techLogos';
import { fitLogo, getLogoBounds, type LogoBounds } from '../lib/logoBounds';
import './HomePage.css';
import './HomeEditorial.css';

type Action = { label?: string; url?: string };
type SectionCopy = { label?: string; h2_lines?: string[]; desc?: string };

interface HomeContent {
  hero?: {
    label?: string;
    title_lines?: string[];
    rotating_lines?: { text: string }[];
    rotation_interval?: number;
    subtitle?: string;
    cta_primary?: Action;
    poster?: string;
  };
  services_preview?: SectionCopy & { link_label?: string };
  about?: SectionCopy & {
    p1?: string;
    p2?: string;
    value_chips?: string[];
    image?: string;
    card?: { title?: string; sub?: string };
  };
  stats?: { end: number; suffix?: string; label: string }[];
  countries?: {
    label?: string;
    h2?: string;
    intro?: string;
    items?: { name: string; flag?: string }[];
  };
  process?: SectionCopy & {
    steps?: { num?: string; title: string; desc: string }[];
    principles?: { title: string; desc: string }[];
  };
  tech_stack?: SectionCopy & { categories?: { id: string; label: string }[]; items?: TechItem[] };
  cta?: SectionCopy & { buttons?: Action[] };
  contact?: {
    label?: string;
    h2?: string;
    brief_link?: Action;
    offices?: { h: string; a: string }[];
    phone?: string;
    email?: string;
    image?: string;
  };
}

interface PageData {
  content_json?: HomeContent | string;
  seo_title?: string;
  seo_desc?: string;
  canonical_url?: string;
  og_title?: string;
  og_desc?: string;
  og_image?: string;
  og_image_alt?: string;
  robots?: string;
}

interface ServicePreview {
  title: string;
  slug: string;
  tagline?: string;
  shortDesc?: string;
  short_desc?: string;
  accent?: string;
  category?: string;
  technologies_json?: string | Array<string | { name?: string }>;
}

/** Short technology names for a service card, from the CMS list of names or name/logo pairs. */
function getServiceTechnologies(service: ServicePreview): string[] {
  let list: unknown = service.technologies_json;
  if (typeof list === 'string') {
    try {
      list = JSON.parse(list);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];
  return list
    .map((entry) => (typeof entry === 'string' ? entry : (entry as { name?: string })?.name))
    .filter((name): name is string => typeof name === 'string' && name.trim() !== '')
    .map((name) => {
      // "Frontend: React & Node.js" reads as "React & Node.js" in a compact tag.
      const detail = name.split(':')[1]?.trim();
      return detail || name.trim();
    });
}

interface WorkPreview {
  slug: string;
  title: string;
  category: string;
  tagline?: string;
  image?: string;
  client?: string;
}

interface TechItem {
  name: string;
  categories: string | string[];
  color?: string;
  logo?: string;
}

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Discovery & Strategy',
    desc: 'We explore your goals, users, requirements, and technical needs to define a clear product roadmap and scalable foundation.',
  },
  {
    num: '02',
    title: 'UX, UI & System Design',
    desc: 'We map user journeys, design intuitive interfaces, and plan the technical architecture needed to bring the product to life.',
  },
  {
    num: '03',
    title: 'Agile Development',
    desc: 'Our engineering team builds your product in focused development cycles, with regular reviews, testing, and visible progress.',
  },
  {
    num: '04',
    title: 'Testing & Launch',
    desc: 'We thoroughly test performance, usability, security, and compatibility before deploying your product with a structured launch process.',
  },
  {
    num: '05',
    title: 'Optimize & Scale',
    desc: 'After launch, we monitor performance, improve the product, and evolve its infrastructure and features as your business grows.',
  },
];

const STATS = [
  { end: 120, suffix: '+', label: 'Projects Delivered' },
  { end: 99, suffix: '%+', label: 'Client Retention' },
  { end: 50, suffix: '+', label: 'Happy Clients' },
  { end: 18, suffix: '-Hour', label: 'Daily Coverage' },
];

const DEFAULT_COUNTRIES = [
  { name: 'Canada', flag: 'https://flagcdn.com/w160/ca.png' },
  { name: 'United Kingdom', flag: 'https://flagcdn.com/w160/gb.png' },
  { name: 'France', flag: 'https://flagcdn.com/w160/fr.png' },
  { name: 'Finland', flag: 'https://flagcdn.com/w160/fi.png' },
  { name: 'Scotland', flag: 'https://flagcdn.com/w160/gb-sct.png' },
  { name: 'United States', flag: 'https://flagcdn.com/w160/us.png' },
  { name: 'Australia', flag: 'https://flagcdn.com/w160/au.png' },
  { name: 'Denmark', flag: 'https://flagcdn.com/w160/dk.png' },
  { name: 'Dubai (UAE)', flag: 'https://flagcdn.com/w160/ae.png' },
  { name: 'Kuwait', flag: 'https://flagcdn.com/w160/kw.png' },
  { name: 'Saudi Arabia', flag: 'https://flagcdn.com/w160/sa.png' },
];

const schemaData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://zaynco.com/#organization',
      name: 'Zaynco Solution',
      url: 'https://zaynco.com',
      logo: 'https://zaynco.com/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
      sameAs: [
        'https://facebook.com/zaynco',
        'https://linkedin.com/company/zaynco',
        'https://instagram.com/zaynco',
        'https://twitter.com/zaynco',
        'https://youtube.com/@zaynco',
      ],
    },
    {
      '@type': 'LocalBusiness',
      '@id': 'https://zaynco.com/#localbusiness',
      name: 'Zaynco Solution',
      url: 'https://zaynco.com',
      logo: 'https://zaynco.com/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
      image: 'https://zaynco.com/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
      telephone: '+8801701754390',
      email: 'hello@zaynco.com',
      priceRange: '$$',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur',
        addressLocality: 'Dhaka',
        postalCode: '1207',
        addressCountry: 'BD',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: '23.7658',
        longitude: '90.3584',
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '00:00',
          closes: '23:59',
        },
      ],
      sameAs: [
        'https://facebook.com/zaynco',
        'https://linkedin.com/company/zaynco',
        'https://instagram.com/zaynco',
        'https://twitter.com/zaynco',
        'https://youtube.com/@zaynco',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://zaynco.com/#website',
      url: 'https://zaynco.com',
      name: 'Zaynco Solution',
      description:
        'Enterprise software engineering, full-stack product development, AI automation, and performance marketing.',
      publisher: {
        '@id': 'https://zaynco.com/#organization',
      },
    },
  ],
};

const DEFAULT_HERO_TITLE = ['We Architect'];
const DEFAULT_ROTATING_LINES: Array<{ text: string }> = [
  { text: 'Systems That Scale.' },
  {
    text: 'Marketing That Converts.',
  },
  { text: 'Devices That Connect.' },
  { text: 'Brands That Stick.' },
  { text: 'Data You Can Trust.' },
  { text: 'Products That Comply.' },
];
// The stock photo the CMS still points to; the section goes without until a real one is set.
const PLACEHOLDER_ABOUT_IMAGE = '/img/home-about.webp';
const LEGACY_WORK_IMAGES: Record<string, string> = {
  '/uploads/works/smart-agro-automation-system.jpg':
    '/uploads/works/smart-agro-automation-system-jpg.webp',
  '/uploads/works/shoishob-marketing.png': '/uploads/works/shoishob-marketing-png.webp',
};
const DEFAULT_TECH_CATEGORIES = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'mobile', label: 'Mobile Apps' },
  { id: 'database', label: 'Database' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'ai', label: 'AI' },
  { id: 'marketing', label: 'Digital Marketing' },
];
const DEFAULT_PRINCIPLES = [
  { title: 'Secure by Design', desc: 'We plan for security and data protection from the start.' },
  { title: 'Quality at Every Release', desc: 'We review and test our work before it goes live.' },
  { title: 'Built to Scale', desc: 'We build software and campaigns that can grow with demand.' },
  { title: 'Clear at Every Step', desc: 'You get regular updates on milestones and performance.' },
];
const DEFAULT_OFFICES = [
  {
    h: 'Bangladesh HQ',
    a: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur, Dhaka-1207, Bangladesh',
  },
  { h: 'European Office', a: 'Girulių g. 5, LT-12124, Vilnius, Lithuania' },
];

function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  return fetch(url, { signal }).then((response) => {
    if (!response.ok) throw new Error(url + ' returned ' + response.status);
    return response.json();
  });
}

function getSectionTitle(lines: string[] | undefined, fallback: string) {
  return lines?.join(' ').trim() || fallback;
}

function ActionLink({ action, className }: { action: Action; className: string }) {
  if (!action.url || !action.label) return null;
  const url = action.url.trim();
  if (!url || /^(?!https?:|mailto:|tel:)[a-z][a-z\d+.-]*:/i.test(url)) return null;
  return /^(?:https?:|mailto:|tel:|\/\/|#)/i.test(url) ? (
    <a href={url} className={className}>
      {action.label}
    </a>
  ) : (
    <Link to={url} className={className}>
      {action.label}
    </Link>
  );
}

// Desktop sizing for logos: a square mark is about baseHeight tall, wordmarks scale down gently.
const TECH_LOGO_FIT = { baseHeight: 36, maxWidth: 118, maxHeight: 36 };

function formatCategoryLabel(label: string) {
  // Short acronyms from the CMS ("Ai") read as acronyms.
  return label.length <= 2 ? label.toUpperCase() : label;
}

function TechLogoImage({ src, name }: { src: string; name: string }) {
  const [bounds, setBounds] = useState<LogoBounds | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    setBounds(undefined);
    void getLogoBounds(src).then((result) => {
      if (active) setBounds(result);
    });
    return () => {
      active = false;
    };
  }, [src]);

  if (!bounds) {
    return (
      <img
        src={src}
        alt={name}
        className="home-tech-logo-fallback"
        data-pending={bounds === undefined ? '' : undefined}
        loading="lazy"
        decoding="async"
      />
    );
  }

  // Crop to the visible box, then scale that box to the shared optical size.
  const box = fitLogo(bounds, TECH_LOGO_FIT);
  const imageWidth = box.width / bounds.width;
  const imageHeight = box.height / bounds.height;
  return (
    <span
      className="home-tech-logo"
      style={
        {
          '--logo-w': `${box.width.toFixed(1)}px`,
          '--logo-h': `${box.height.toFixed(1)}px`,
          '--img-w': `${imageWidth.toFixed(1)}px`,
          '--img-h': `${imageHeight.toFixed(1)}px`,
          '--img-x': `${(-bounds.x * imageWidth).toFixed(1)}px`,
          '--img-y': `${(-bounds.y * imageHeight).toFixed(1)}px`,
        } as React.CSSProperties
      }
    >
      <img src={src} alt={name} loading="lazy" decoding="async" />
    </span>
  );
}

function TechnologyStackSection({
  copy,
  items,
  categories,
}: {
  copy?: HomeContent['tech_stack'];
  items: TechItem[];
  categories: { id: string; label: string }[];
}) {
  const [active, setActive] = useState('all');
  const technologies = items
    .map((item) => ({
      ...item,
      categories: Array.isArray(item.categories)
        ? item.categories
        : String(item.categories || '')
            .split(',')
            .map((category) => category.trim()),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const filters = [
    { id: 'all', label: 'All Technologies' },
    ...categories.filter(
      (category) =>
        category.id !== 'all' && technologies.some((item) => item.categories.includes(category.id)),
    ),
  ];
  const currentFilter = filters.some((filter) => filter.id === active) ? active : 'all';
  const filtered = technologies.filter(
    (item) => currentFilter === 'all' || item.categories.includes(currentFilter),
  );

  if (items.length === 0) return null;

  return (
    <section className="hx-section hx-tech" aria-labelledby="home-tech-title">
      <div className="home-wrap">
        <div className="hx-tech-head">
          <h2 id="home-tech-title">
            {getSectionTitle(copy?.h2_lines, 'The Engine Behind Our Platforms')}
          </h2>
          <div className="hx-tabs" role="group" aria-label="Filter technologies">
            {filters.map((filter) => (
              <button
                key={filter.id}
                type="button"
                aria-pressed={currentFilter === filter.id}
                aria-controls="home-tech-results"
                onClick={() => setActive(filter.id)}
              >
                {filter.id === 'all' ? 'All' : formatCategoryLabel(filter.label)}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          Showing {filtered.length} technologies
        </p>
        <ul id="home-tech-results" className="hx-tech-grid">
          {filtered.map((tech) => (
            <li key={tech.name} title={tech.name}>
              {tech.logo ? (
                <TechLogoImage src={tech.logo} name={tech.name} />
              ) : (
                <span className="home-tech-icon" style={{ color: tech.color }}>
                  {getTechLogo(tech.name, tech.color || '#1a56c0')}
                  <span className="sr-only">{tech.name}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ContactFormSection({ services }: { services: ServicePreview[] }) {
  const { state, errors, submit } = useLeadSubmit();
  const [token, setToken] = useState('');
  const [turnstileSiteKey, setTurnstileSiteKey] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchPublicJson<Record<string, string>>('/api/settings')
      .then((settings) => {
        if (controller.signal.aborted) return;
        if (settings.turnstileEnabled === '1' || settings.turnstileEnabled === 'true') {
          setTurnstileSiteKey(
            settings.turnstileSiteKey || import.meta.env.VITE_TURNSTILE_SITE_KEY || '',
          );
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) console.error(error);
      });
    return () => controller.abort();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void submit({
      source: 'home',
      name: [form.get('firstName'), form.get('lastName')].join(' ').trim(),
      email: String(form.get('email') ?? ''),
      phone: String(form.get('phone') ?? ''),
      service: String(form.get('service') ?? ''),
      message: String(form.get('message') ?? ''),
      consent: true,
      token,
      website: String(form.get('website') ?? ''),
    });
  }

  return (
    <div className="hx-form">
      {state === 'success' ? (
        <div className="home-contact-success" role="status">
          <CheckCircle2 size={28} aria-hidden="true" />
          <h3>Thank you for reaching out.</h3>
          <p>We’ve received your message. Our team will be in touch shortly.</p>
        </div>
      ) : (
        <form className="home-contact-form" onSubmit={handleSubmit}>
          <div className="home-honeypot" aria-hidden="true">
            <label htmlFor="hf-website">Website</label>
            <input id="hf-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="home-form-row">
            <label htmlFor="hf-firstName">
              First name
              <input
                id="hf-firstName"
                name="firstName"
                autoComplete="given-name"
                placeholder="John"
                required
              />
            </label>
            <label htmlFor="hf-lastName">
              Last name
              <input
                id="hf-lastName"
                name="lastName"
                autoComplete="family-name"
                placeholder="Doe"
                required
              />
            </label>
          </div>
          <div className="home-form-row">
            <label htmlFor="hf-email">
              Email
              <input
                id="hf-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                required
              />
            </label>
            <label htmlFor="hf-phone">
              Phone <span>(optional)</span>
              <input
                id="hf-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+1 (555) 000-0000"
              />
            </label>
          </div>
          <label htmlFor="hf-service">
            Service <span>(optional)</span>
            <select id="hf-service" name="service">
              <option value="">Select a service</option>
              {services.map((service) => (
                <option key={service.slug}>{service.title}</option>
              ))}
            </select>
          </label>
          <label htmlFor="hf-message">
            Message
            <textarea
              id="hf-message"
              name="message"
              rows={5}
              placeholder="Tell us about your project, goals, and timeline..."
              required
            />
          </label>
          {errors && (
            <p className="home-form-error" role="alert">
              {Object.values(errors).join(' ')}
            </p>
          )}
          <div className="home-contact-submit">
            {turnstileSiteKey && (
              <Turnstile siteKey={turnstileSiteKey} onToken={setToken} size="compact" />
            )}
            <button
              type="submit"
              className="home-button home-button-accent"
              disabled={state === 'submitting' || (!!turnstileSiteKey && !token)}
            >
              {state === 'submitting' ? 'Sending…' : 'Send message'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

const WORK_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format';

function WorkSection({ works }: { works: WorkPreview[] }) {
  return (
    <section className="hx-section hx-work" aria-labelledby="home-work-title">
      <div className="home-wrap">
        <div className="hx-work-head">
          <h2 id="home-work-title">Selected work</h2>
          <ActionLink action={{ label: 'All case studies', url: '/works' }} className="hx-link" />
        </div>
        <ul className="hx-work-grid">
          {works.map((work) => (
            <li key={work.slug}>
              <Link to={`/works/${work.slug}`} className="hx-work-item">
                <div className="hx-work-image">
                  <img
                    src={
                      work.image
                        ? (LEGACY_WORK_IMAGES[work.image] ?? work.image)
                        : WORK_IMAGE_FALLBACK
                    }
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={(event) => {
                      const image = event.currentTarget;
                      if (image.getAttribute('src') !== WORK_IMAGE_FALLBACK)
                        image.src = WORK_IMAGE_FALLBACK;
                    }}
                  />
                </div>
                <h3>{work.title}</h3>
                {work.tagline && <p>{work.tagline}</p>}
                {work.client && <p className="hx-work-client">{work.client}</p>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

interface Testimonial {
  id: string;
  author: string;
  role?: string;
  company?: string;
  body: string;
}

function QuoteSection() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getJson<Testimonial[]>('/api/testimonials', controller.signal)
      .then((data) => {
        if (Array.isArray(data)) setItems(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) console.error('Failed to load testimonials:', error);
      });
    return () => controller.abort();
  }, []);

  const item = items[index];
  if (!item) return null;
  const move = (step: number) => setIndex((index + step + items.length) % items.length);

  return (
    <section className="hx-section hx-quote" aria-labelledby="home-quote-title">
      <div className="home-wrap hx-quote-layout">
        <div className="hx-quote-side">
          <h2 id="home-quote-title">What clients say</h2>
          {items.length > 1 && (
            <div className="hx-quote-nav">
              <button type="button" aria-label="Previous testimonial" onClick={() => move(-1)}>
                <MoveLeft size={20} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Next testimonial" onClick={() => move(1)}>
                <MoveRight size={20} aria-hidden="true" />
              </button>
              <span>
                {index + 1} of {items.length}
              </span>
            </div>
          )}
        </div>
        <figure aria-live="polite">
          <blockquote>
            <p>“{item.body.replace(/\s*--\s*/g, ' – ')}”</p>
          </blockquote>
          <figcaption>
            <strong>{item.author}</strong>
            <span>{[item.role, item.company].filter(Boolean).join(', ')}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

// Each API response updates HomePage state; memoizing the heavy sections keeps one response
// from re-rendering (and re-measuring) the whole page.
const TechnologyStack = memo(TechnologyStackSection);
const ContactForm = memo(ContactFormSection);
const Work = memo(WorkSection);
const Quotes = memo(QuoteSection);
const NO_TECH_ITEMS: TechItem[] = [];

export function HomePage() {
  const { openLeadDrawer } = useLeadDrawer();
  const prefersReducedMotion = useReducedMotion();
  const { page: pageData, heroReady } = useCmsPage<PageData>('home');
  const [services, setServices] = useState<ServicePreview[]>([]);
  const [works, setWorks] = useState<WorkPreview[]>([]);
  const [techItems, setTechItems] = useState<TechItem[]>();
  const [techCategories, setTechCategories] = useState<{ id: string; label: string }[]>([]);
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const onError = (error: unknown) => {
      if (!signal.aborted) console.error(error);
    };
    // Below-the-fold data renders at low priority so it can't stall the hero's entrance.
    const later = <T,>(update: () => void, data: T) => {
      if (!signal.aborted && Array.isArray(data)) startTransition(update);
    };
    getJson<ServicePreview[]>('/api/services', signal)
      .then((data) => later(() => setServices(data), data))
      .catch(onError);
    getJson<WorkPreview[]>('/api/works', signal)
      .then((data) => later(() => setWorks(data), data))
      .catch(onError);
    getJson<TechItem[]>('/api/tech-stack', signal)
      .then((data) => later(() => setTechItems(data), data))
      .catch(onError);
    getJson<{ slug: string; name: string }[]>('/api/categories/public/tech_stacks', signal)
      .then((data) =>
        later(
          () => setTechCategories(data.map(({ slug, name }) => ({ id: slug, label: name }))),
          data,
        ),
      )
      .catch(onError);
    return () => controller.abort();
  }, []);

  const copy = typeof pageData?.content_json === 'object' ? pageData.content_json : undefined;
  const {
    hero,
    services_preview: serviceCopy,
    about,
    countries,
    process,
    tech_stack: tech,
    cta,
    contact,
  } = copy ?? {};
  const heading = hero?.title_lines?.filter((line) => line.trim());
  const rotatingLines =
    hero?.rotating_lines !== undefined
      ? hero.rotating_lines.filter((item) => item?.text?.trim())
      : DEFAULT_ROTATING_LINES;
  const rotatingCount = rotatingLines.length;
  const rotationInterval =
    hero?.rotation_interval && hero.rotation_interval >= 1500 ? hero.rotation_interval : 5000;

  useEffect(() => {
    if (prefersReducedMotion || rotatingCount <= 1) return;
    const timer = window.setInterval(() => {
      setActiveHeroIndex((prev) => (prev + 1) % rotatingCount);
    }, rotationInterval);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, rotatingCount, rotationInterval]);

  const staticHeroLine = heading?.[0] || DEFAULT_HERO_TITLE[0];
  const activeRotatingLine =
    rotatingCount > 0 ? rotatingLines[activeHeroIndex % rotatingCount] : undefined;
  const heroLines = heading?.length ? heading : DEFAULT_HERO_TITLE;
  const stats = copy?.stats ?? STATS;
  const currentServices: ServicePreview[] = services.length ? services : SERVICES;
  // Projects with their own photography lead; stock imagery follows.
  const selectedWorks = useMemo(() => {
    const hasOwnPhoto = (work: WorkPreview) => Number(Boolean(work.image?.startsWith('/uploads/')));
    return works
      .filter((work) => work.category?.trim().toLowerCase() === 'iot')
      .sort((a, b) => hasOwnPhoto(b) - hasOwnPhoto(a))
      .slice(0, 4);
  }, [works]);
  const serviceGroups = useMemo(() => {
    const groups = new Map<string, ServicePreview[]>();
    for (const service of currentServices) {
      const name = service.category?.trim() || 'Services';
      groups.set(name, [...(groups.get(name) ?? []), service]);
    }
    return [...groups];
  }, [currentServices]);
  const countryItems = countries?.items ?? DEFAULT_COUNTRIES;
  const steps = process?.steps ?? PROCESS_STEPS;
  const principles = process?.principles ?? DEFAULT_PRINCIPLES;
  const phone = contact?.phone || '+880 1701-754390';
  const email = contact?.email || 'hello@zaynco.com';

  return (
    <div className="zayn-home hx">
      <SEO
        title={pageData?.seo_title || 'Custom Enterprise Software & Web Development'}
        description={
          pageData?.seo_desc ||
          'We build high-performance web applications, custom platforms, native mobile apps, and automation systems tailored to your scaling and compliance needs.'
        }
        schema={schemaData}
        canonicalUrl={pageData?.canonical_url}
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />

      <section id="hero" className="hx-hero" aria-labelledby="home-title">
        <div className="home-wrap" data-hero-ready={heroReady ? '' : undefined}>
          <h1 id="home-title">
            {activeRotatingLine ? (
              <>
                <span>{staticHeroLine} </span>
                <span className="hx-hero-line" aria-live="off">
                  {/* Invisible copies of every line hold the space of the tallest one. */}
                  {rotatingLines.map(({ text }, index) => (
                    <span
                      key={index}
                      className="hx-hero-sizer"
                      data-text={text}
                      aria-hidden="true"
                    />
                  ))}
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={activeRotatingLine.text}
                      initial={prefersReducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
                    >
                      {activeRotatingLine.text}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </>
            ) : (
              heroLines.map((line, index) => <span key={index}>{line} </span>)
            )}
          </h1>
          <div className="hx-hero-intro">
            <p>
              {hero?.subtitle ||
                'Zaynco is a transnational software engineering and digital agency. We combine robust system architecture, premium interactive design, and performance growth strategy to build platforms that scale.'}
            </p>
            <div className="hx-hero-actions">
              <button
                className="home-button home-button-accent"
                type="button"
                onClick={() => openLeadDrawer('Web Development')}
              >
                Start your project
              </button>
              <ActionLink
                action={{
                  label: hero?.cta_primary?.label || 'View services',
                  url: hero?.cta_primary?.url || '/services',
                }}
                className="hx-link"
              />
            </div>
          </div>
          {stats.length > 0 && (
            <dl className="hx-stats">
              {stats.map(({ end, suffix, label }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    {end}
                    {suffix}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <section id="services" className="hx-section" aria-labelledby="home-services-title">
        <div className="home-wrap">
          <div className="hx-services-head">
            <h2 id="home-services-title">
              {getSectionTitle(serviceCopy?.h2_lines, 'Services That Move Businesses Forward')}
            </h2>
            <p>
              {serviceCopy?.desc ||
                'End-to-end digital solutions, from strategy through execution.'}
            </p>
          </div>
          {serviceGroups.map(([group, items], groupIndex) => (
            <div key={group} className="hx-service-group">
              <h3 id={'home-service-group-' + groupIndex}>{group}</h3>
              <ul aria-labelledby={'home-service-group-' + groupIndex}>
                {items.map((service) => {
                  const technologies = getServiceTechnologies(service).slice(0, 4);
                  return (
                    <li key={service.slug}>
                      <Link to={'/services/' + service.slug} className="hx-service">
                        <h4>{service.title}</h4>
                        <div>
                          <p>{service.tagline || service.shortDesc || service.short_desc}</p>
                          {technologies.length > 0 && (
                            <p className="hx-service-tech">{technologies.join(', ')}</p>
                          )}
                        </div>
                        <ArrowUpRight size={22} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <p className="hx-services-foot">
            Not sure which one fits?{' '}
            <button type="button" className="hx-link" onClick={() => openLeadDrawer()}>
              Tell us what you’re building
            </button>
          </p>
        </div>
      </section>

      {selectedWorks.length > 0 && <Work works={selectedWorks} />}

      <section id="about" className="hx-section hx-about" aria-labelledby="home-about-title">
        <div className="home-wrap hx-about-layout">
          <div>
            <h2 id="home-about-title">
              {getSectionTitle(about?.h2_lines, 'Transparency, Trust, and Results.')}
            </h2>
            <div
              className="hx-about-copy"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(
                  (about?.p1 ||
                    '<p>Zaynco is a global software engineering and digital agency serving enterprise clients and growing brands across North America, Europe, and Asia.</p>') +
                    (about?.p2 ||
                      '<p>Our distributed team works across time zones and follows a shared development process, so you can collaborate with us from wherever you work.</p>'),
                ),
              }}
            />
            <ActionLink
              action={{ label: 'More about Zaynco', url: '/about' }}
              className="hx-link"
            />
          </div>
          <div>
            {about?.image && about.image !== PLACEHOLDER_ABOUT_IMAGE && (
              <img src={about.image} alt="" loading="lazy" decoding="async" />
            )}
            {countryItems.length > 0 && (
              <>
                <h3>{countries?.h2 || 'Countries We Worked In'}</h3>
                <ul className="hx-countries">
                  {countryItems.map(({ name, flag }) => (
                    <li key={name}>
                      {flag && <img src={flag} alt="" width="24" height="16" loading="lazy" />}
                      {name}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      <section id="process" className="hx-section" aria-labelledby="home-process-title">
        <div className="home-wrap hx-process">
          <div className="hx-process-head">
            <h2 id="home-process-title">
              {getSectionTitle(process?.h2_lines, 'A Process Built for Results')}
            </h2>
            <p>
              {process?.desc ||
                'From the first conversation to launch and beyond, you know what we’re building and what comes next.'}
            </p>
          </div>
          <ol className="hx-steps">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true">{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        {principles.length > 0 && (
          <dl className="home-wrap hx-principles">
            {principles.map((principle) => (
              <div key={principle.title}>
                <dt>{principle.title}</dt>
                <dd>{principle.desc}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <Quotes />

      <TechnologyStack
        copy={tech}
        items={techItems ?? tech?.items ?? NO_TECH_ITEMS}
        categories={
          techCategories.length ? techCategories : (tech?.categories ?? DEFAULT_TECH_CATEGORIES)
        }
      />

      <section id="contact" className="hx-section hx-contact" aria-labelledby="home-contact-title">
        <div className="home-wrap hx-contact-layout">
          <div>
            <h2 id="home-contact-title">{contact?.h2 || 'Let’s Talk'}</h2>
            <p>{cta?.desc || 'Tell us what you’re building and where you’d like to take it.'}</p>
            <p className="hx-contact-direct">
              <a href={'mailto:' + email}>{email}</a>
              <a href={'tel:' + phone.replace(/[^\d+]/g, '')}>{phone}</a>
            </p>
            <dl className="hx-offices">
              {(contact?.offices ?? DEFAULT_OFFICES).map(({ h, a }) => (
                <div key={h}>
                  <dt>{h}</dt>
                  <dd>{a}</dd>
                </div>
              ))}
            </dl>
            <div className="hx-contact-links">
              {(
                cta?.buttons ?? [
                  { label: 'Build Your Project Brief', url: '/brief' },
                  { label: 'Our Company Profile', url: '/profile' },
                ]
              ).map((action) => (
                <ActionLink key={action.url} action={action} className="hx-link" />
              ))}
            </div>
          </div>
          <ContactForm services={currentServices} />
        </div>
      </section>
    </div>
  );
}
