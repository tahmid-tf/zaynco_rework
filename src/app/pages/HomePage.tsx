import {
  memo,
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  FormEvent,
  KeyboardEvent,
  PointerEvent as ReactPointerEvent,
  RefCallback,
  RefObject,
} from 'react';
import DOMPurify from 'dompurify';
import { useCmsPage } from '../lib/cmsPage';
import { fetchPublicJson } from '../lib/publicData';
import { CountUpStats, ENTRANCE_SETTLE_MS, useEntrances, useProcessTrack } from '../lib/pageMotion';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  ChartNoAxesCombined,
  Check,
  CheckCircle2,
  CircuitBoard,
  ClipboardList,
  CodeXml,
  Compass,
  Eye,
  Globe,
  Handshake,
  Layers,
  Mail,
  MapPin,
  MoveDown,
  MoveLeft,
  MoveRight,
  PanelsTopLeft,
  Repeat2,
  Phone,
  Rocket,
  ScanLine,
  Shapes,
  ShieldCheck,
  Smartphone,
  UsersRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import heroVideo from '../../assets/zaynco-video.mp4';
import { SEO, SERVICES } from '../_shared';
import { useLeadDrawer } from '../components/LeadDrawer';
import { TestimonialsSection as TestimonialsSectionBase } from '../components/TestimonialsSection';
import { Turnstile } from '../components/Turnstile';
import { useLeadSubmit } from '../lib/useLeadSubmit';
import { getTechLogo } from './techLogos';
import { fitLogo, getLogoBounds, type LogoBounds } from '../lib/logoBounds';
import './HomePage.css';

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
    icon: Compass,
    title: 'Discovery & Strategy',
    desc: 'We explore your goals, users, requirements, and technical needs to define a clear product roadmap and scalable foundation.',
  },
  {
    num: '02',
    icon: PanelsTopLeft,
    title: 'UX, UI & System Design',
    desc: 'We map user journeys, design intuitive interfaces, and plan the technical architecture needed to bring the product to life.',
  },
  {
    num: '03',
    icon: CodeXml,
    title: 'Agile Development',
    desc: 'Our engineering team builds your product in focused development cycles, with regular reviews, testing, and visible progress.',
  },
  {
    num: '04',
    icon: Rocket,
    title: 'Testing & Launch',
    desc: 'We thoroughly test performance, usability, security, and compatibility before deploying your product with a structured launch process.',
  },
  {
    num: '05',
    icon: ChartNoAxesCombined,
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

// Groups the CMS country list into regions for the footprint panel. Names are matched
// loosely; anything unmapped is listed under "Worldwide".
const REGION_ORDER = [
  'North America',
  'Europe',
  'Middle East',
  'Asia',
  'Oceania',
  'Africa',
  'South America',
  'Worldwide',
];
const COUNTRY_REGIONS: [RegExp, string][] = [
  [/canada|united states|\busa?\b|america|mexico/, 'North America'],
  [/brazil|argentina|chile|colombia|peru/, 'South America'],
  [
    /united kingdom|\buk\b|england|scotland|wales|ireland|france|finland|denmark|germany|netherlands|sweden|norway|lithuania|latvia|estonia|poland|spain|portugal|italy|belgium|switzerland|austria/,
    'Europe',
  ],
  [
    /uae|emirates|dubai|abu dhabi|kuwait|saudi|qatar|oman|bahrain|jordan|turkey|israel/,
    'Middle East',
  ],
  [
    /bangladesh|india|pakistan|singapore|malaysia|japan|china|korea|indonesia|thailand|vietnam|philippines|nepal|sri lanka/,
    'Asia',
  ],
  [/australia|new zealand/, 'Oceania'],
  [/nigeria|kenya|egypt|south africa|morocco|ghana/, 'Africa'],
];

function groupCountriesByRegion(items: { name: string; flag?: string }[]) {
  const groups = new Map<string, { name: string; flag?: string; index: number }[]>();
  items.forEach((country, index) => {
    const key = country.name.toLowerCase();
    const region = COUNTRY_REGIONS.find(([pattern]) => pattern.test(key))?.[1] ?? 'Worldwide';
    groups.set(region, [...(groups.get(region) ?? []), { ...country, index }]);
  });
  return REGION_ORDER.filter((region) => groups.has(region)).map((region) => ({
    region,
    countries: groups.get(region) ?? [],
  }));
}

// Segment colours for the region breakdown bar, from the brand blue to its lightest tint.
const REGION_SHADES = ['#2376ed', '#6ea3f7', '#a9c6f5', '#dbe7fb', '#1a56c0', '#4d8ef2'];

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

const HOME_SERVICE_ICONS = new Map<string, LucideIcon>([
  ['web-development', CodeXml],
  ['mobile-apps', Smartphone],
  ['digital-marketing', ChartNoAxesCombined],
  ['ux-design', PanelsTopLeft],
  ['iot-solutions', CircuitBoard],
  ['branding', Shapes],
  ['dpp', ScanLine],
  ['offshore-staff-augmentation', UsersRound],
  ['staff-augmentation', UsersRound],
]);

// Outline icons for the About values; unknown CMS values fall back to a badge.
const VALUE_ICONS: Record<string, LucideIcon> = {
  transparency: Eye,
  persistence: Repeat2,
  'mutual trust': Handshake,
  trust: Handshake,
  integrity: ShieldCheck,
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
const DEFAULT_HERO_POSTER = '/img/home-motion-poster.webp';
const HERO_PLAYBACK_RATE = 0.72;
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
const PRINCIPLE_ICONS: Record<string, LucideIcon> = {
  'Secure by Design': ShieldCheck,
  'Quality at Every Release': BadgeCheck,
  'Built to Scale': Layers,
  'Clear at Every Step': Eye,
};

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

function SectionLabel({ children }: { children: string }) {
  return <p className="home-kicker">{children}</p>;
}

// Visitors on Data Saver or a slow connection get the hero poster instead of the 1 MB video.
function prefersLightweightMedia() {
  if (typeof navigator === 'undefined') return false;
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
  ).connection;
  return Boolean(
    connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? ''),
  );
}

function HeroMotion({ poster, start }: { poster: string; start: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [motionEnabled, setMotionEnabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [videoFailed, setVideoFailed] = useState(false);
  const [lightweight] = useState(prefersLightweightMedia);
  const [playAllowed, setPlayAllowed] = useState(false);
  const showVideo = motionEnabled && !videoFailed && !lightweight;

  // Keep the poster up while the hero copy enters, so video decoding doesn't compete with it.
  useEffect(() => {
    if (!start || playAllowed) return;
    const timer = window.setTimeout(() => setPlayAllowed(true), ENTRANCE_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [start, playAllowed]);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function syncPreference() {
      setMotionEnabled(!preference.matches);
    }
    preference.addEventListener('change', syncPreference);
    return () => preference.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!showVideo || !playAllowed || !video) return;
    video.defaultPlaybackRate = HERO_PLAYBACK_RATE;
    video.playbackRate = HERO_PLAYBACK_RATE;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [showVideo, playAllowed]);

  return (
    <div className="home-hero-art" aria-hidden="true">
      {showVideo ? (
        <video
          ref={videoRef}
          src={heroVideo}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setVideoFailed(true)}
        />
      ) : (
        <img src={poster} alt="" width="1280" height="720" fetchPriority="high" />
      )}
    </div>
  );
}

function ActionLink({
  action,
  className,
  icon = <MoveRight className="home-action-arrow" size={18} aria-hidden="true" />,
}: {
  action: Action;
  className: string;
  icon?: React.ReactNode;
}) {
  if (!action.url || !action.label) return null;
  const url = action.url.trim();
  if (!url || /^(?!https?:|mailto:|tel:)[a-z][a-z\d+.-]*:/i.test(url)) return null;
  const content = (
    <>
      {action.label}
      {icon}
    </>
  );
  return /^(?:https?:|mailto:|tel:|\/\/|#)/i.test(url) ? (
    <a href={url} className={className}>
      {content}
    </a>
  ) : (
    <Link to={url} className={className}>
      {content}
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
  entranceRef,
}: {
  copy?: HomeContent['tech_stack'];
  items: TechItem[];
  categories: { id: string; label: string }[];
  entranceRef: RefCallback<HTMLElement>;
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
    { id: 'all', label: 'All technologies' },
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
    <section
      className="home-section home-surface-alt home-technology"
      aria-labelledby="home-tech-title"
    >
      <div className="home-wrap">
        <div ref={entranceRef} className="home-section-head">
          <div>
            <SectionLabel>{copy?.label || 'Technology Stack'}</SectionLabel>
            <h2 id="home-tech-title">
              {getSectionTitle(copy?.h2_lines, 'The Engine Behind Our Platforms')}
            </h2>
          </div>
          <p>
            {copy?.desc ||
              'The frameworks and tools we use to build secure, high-performance platforms.'}
          </p>
        </div>
        <div ref={entranceRef} className="home-tech-menu-wrap">
          <div className="home-tech-menu" role="group" aria-label="Filter technologies">
            {filters.map((filter) => {
              const isActive = currentFilter === filter.id;
              const count =
                filter.id === 'all'
                  ? technologies.length
                  : technologies.filter((item) => item.categories.includes(filter.id)).length;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={isActive}
                  aria-controls="home-tech-results"
                  onClick={(event) => {
                    setActive(filter.id);
                    // On narrow screens the menu scrolls; keep the chosen tab fully visible.
                    event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                  }}
                  className="home-tech-filter"
                >
                  {isActive && (
                    <motion.span
                      layoutId="home-tech-filter-pill"
                      className="home-tech-filter-pill"
                      transition={{ type: 'spring', stiffness: 520, damping: 42, mass: 0.9 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="home-tech-filter-label">
                    {formatCategoryLabel(filter.label)}
                  </span>
                  <span className="home-tech-filter-count" aria-hidden="true">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          Showing {filtered.length} technologies
        </p>
        <ul key={currentFilter} id="home-tech-results" className="home-tech-grid">
          {filtered.map((tech, index) => (
            <li
              key={tech.name}
              className="home-tech-card"
              title={tech.name}
              style={{ animationDelay: `${Math.min(index, 14) * 18}ms` }}
            >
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
    <div
      className="home-contact-card home-rounded p-6 sm:p-8 lg:p-10 relative overflow-hidden h-full"
      style={{
        background: 'var(--home-card)',
        border: '1px solid var(--home-line)',
      }}
    >
      <div
        className="relative z-10 mb-6 pb-5"
        style={{ borderBottom: '1px solid var(--home-rule, var(--home-line))' }}
      >
        <h3 className="font-display text-xl font-bold" style={{ color: 'var(--home-text)' }}>
          Send a Message
        </h3>
        <p className="text-sm mt-1" style={{ color: 'var(--home-muted)' }}>
          Share a few details and our engineering or strategy lead will reply within one business
          day.
        </p>
      </div>

      {state === 'success' ? (
        <div className="home-contact-success relative z-10 text-center py-12" role="status">
          <div className="home-contact-success-icon w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-2">
            <CheckCircle2 size={28} aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl font-bold" style={{ color: 'var(--home-text)' }}>
            Thank you for reaching out.
          </h3>
          <p className="text-sm max-w-sm mx-auto" style={{ color: 'var(--home-muted)' }}>
            We’ve received your message. Our team will be in touch shortly.
          </p>
        </div>
      ) : (
        <form className="home-contact-form relative z-10" onSubmit={handleSubmit}>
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
              {state === 'submitting' ? 'Sending…' : 'Send message'}{' '}
              <MoveRight className="home-action-arrow" size={18} aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

const WORK_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format';
const WORK_MS_PER_CARD = 6500;
const WORK_STEP_EASE_MS = 340;
const WORK_INTERACTION_RESUME_MS = 1800;

function normalizeMarqueeTime(ms: number, duration: number) {
  return ((ms % duration) + duration) % duration;
}

function getWorkScrollStops(track: HTMLUListElement, count: number) {
  const start =
    track.firstElementChild instanceof HTMLElement ? track.firstElementChild.offsetLeft : 0;
  const end = track.scrollWidth - track.clientWidth;
  return Array.from(track.children)
    .slice(0, count)
    .map((slide) => (slide instanceof HTMLElement ? Math.min(slide.offsetLeft - start, end) : 0));
}

function getWorkLoopWidth(track: HTMLUListElement, count: number) {
  const first = track.children[0];
  const cloneStart = track.children[count];
  if (first instanceof HTMLElement && cloneStart instanceof HTMLElement) {
    return cloneStart.offsetLeft - first.offsetLeft;
  }
  return track.scrollWidth / 2;
}

function HomeWorkCarouselSection({
  works,
  entranceRef,
}: {
  works: WorkPreview[];
  entranceRef: RefCallback<HTMLElement>;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const activeSlide = useRef(0);
  const marqueeAnim = useRef<Animation | null>(null);
  const stepRaf = useRef<number | undefined>(undefined);
  const resumeTimer = useRef<number | undefined>(undefined);
  const dragState = useRef<{
    pointerId: number;
    startX: number;
    startTime: number;
    loopWidth: number;
    dragged: boolean;
  } | null>(null);
  const suppressNextClick = useRef(false);
  const hasSlides = works.length > 1;
  const useGpuMarquee = hasSlides && !prefersReducedMotion;
  const marqueeDurationMs = Math.max(18000, works.length * WORK_MS_PER_CARD);
  const renderedWorks = useGpuMarquee ? [...works, ...works] : works;
  const shouldPlay = useGpuMarquee && inView && !hoverPaused && !focusPaused && !interactionPaused;

  function pauseBrieflyForInteraction() {
    if (resumeTimer.current !== undefined) {
      window.clearTimeout(resumeTimer.current);
    }
    setInteractionPaused(true);
    resumeTimer.current = window.setTimeout(() => {
      setInteractionPaused(false);
      resumeTimer.current = undefined;
    }, WORK_INTERACTION_RESUME_MS);
  }

  useEffect(() => {
    return () => {
      if (resumeTimer.current !== undefined) window.clearTimeout(resumeTimer.current);
      if (stepRaf.current !== undefined) window.cancelAnimationFrame(stepRaf.current);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.15,
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element || !useGpuMarquee || typeof element.animate !== 'function') return;

    const anim = element.animate(
      [{ transform: 'translate3d(0, 0, 0)' }, { transform: 'translate3d(-50%, 0, 0)' }],
      {
        duration: marqueeDurationMs,
        iterations: Infinity,
        easing: 'linear',
      },
    );
    anim.pause();
    marqueeAnim.current = anim;

    return () => {
      anim.cancel();
      if (marqueeAnim.current === anim) marqueeAnim.current = null;
    };
  }, [useGpuMarquee, marqueeDurationMs]);

  useEffect(() => {
    const anim = marqueeAnim.current;
    if (!anim) return;

    function syncVisibility() {
      if (!marqueeAnim.current) return;
      if (shouldPlay && !document.hidden) {
        marqueeAnim.current.play();
      } else {
        marqueeAnim.current.pause();
      }
    }

    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, [shouldPlay]);

  useEffect(() => {
    if (!useGpuMarquee) return;
    const syncCounter = window.setInterval(() => {
      const anim = marqueeAnim.current;
      if (!anim) return;
      const progress =
        normalizeMarqueeTime(Number(anim.currentTime ?? 0), marqueeDurationMs) / marqueeDurationMs;
      const nextActive = Math.floor(progress * works.length) % works.length;
      if (nextActive !== activeSlide.current) {
        activeSlide.current = nextActive;
        setActive(nextActive);
      }
    }, 220);
    return () => window.clearInterval(syncCounter);
  }, [useGpuMarquee, works.length, marqueeDurationMs]);

  function syncReducedMotionSlide() {
    const viewport = viewportRef.current;
    const element = track.current;
    if (!viewport || !element || useGpuMarquee) return;
    const offset = viewport.scrollLeft;
    const stops = getWorkScrollStops(element, works.length);
    const closest = stops.reduce(
      (best, stop, index) =>
        Math.abs(stop - offset) < Math.abs(stops[best] - offset) ? index : best,
      0,
    );
    activeSlide.current = closest;
    setActive(closest);
  }

  function animateMarqueeToTime(targetMs: number) {
    const activeAnim = marqueeAnim.current;
    if (!activeAnim) return;
    if (stepRaf.current !== undefined) window.cancelAnimationFrame(stepRaf.current);

    activeAnim.pause();
    const startTime = Number(activeAnim.currentTime ?? 0);
    const delta = targetMs - startTime;
    const startStamp = performance.now();

    function frame(now: number) {
      if (!activeAnim) return;
      const elapsed = now - startStamp;
      const t = Math.min(elapsed / WORK_STEP_EASE_MS, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = normalizeMarqueeTime(startTime + delta * eased, marqueeDurationMs);
      activeAnim.currentTime = next;

      const idx = Math.floor((next / marqueeDurationMs) * works.length) % works.length;
      if (idx !== activeSlide.current) {
        activeSlide.current = idx;
        setActive(idx);
      }

      if (t < 1) {
        stepRaf.current = window.requestAnimationFrame(frame);
      } else {
        stepRaf.current = undefined;
      }
    }

    stepRaf.current = window.requestAnimationFrame(frame);
  }

  function moveTo(index: number) {
    if (!hasSlides) return;
    const targetIndex = ((index % works.length) + works.length) % works.length;

    if (!useGpuMarquee) {
      const viewport = viewportRef.current;
      const element = track.current;
      if (!viewport || !element) return;
      viewport.scrollTo({
        left: getWorkScrollStops(element, works.length)[targetIndex],
        behavior: 'instant',
      });
      activeSlide.current = targetIndex;
      setActive(targetIndex);
      return;
    }

    pauseBrieflyForInteraction();
    const anim = marqueeAnim.current;
    if (!anim) return;
    const stepMs = marqueeDurationMs / works.length;
    const currentMs = normalizeMarqueeTime(Number(anim.currentTime ?? 0), marqueeDurationMs);
    const currentSlot = Math.round(currentMs / stepMs);
    const deltaSlots = index - active;
    const targetMs =
      Math.abs(deltaSlots) === 1 ? (currentSlot + deltaSlots) * stepMs : targetIndex * stepMs;
    animateMarqueeToTime(targetMs);
  }

  function handleTrackKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || !hasSlides) return;

    const destinations: Record<string, number> = {
      ArrowLeft: active - 1,
      ArrowRight: active + 1,
      Home: 0,
      End: works.length - 1,
    };
    const index = destinations[event.key];
    if (index === undefined) return;
    event.preventDefault();
    moveTo(index);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!useGpuMarquee || !marqueeAnim.current || !track.current || event.button !== 0) return;
    if (stepRaf.current !== undefined) {
      window.cancelAnimationFrame(stepRaf.current);
      stepRaf.current = undefined;
    }
    const loopWidth = getWorkLoopWidth(track.current, works.length);
    if (!loopWidth) return;
    dragState.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startTime: normalizeMarqueeTime(
        Number(marqueeAnim.current.currentTime ?? 0),
        marqueeDurationMs,
      ),
      loopWidth,
      dragged: false,
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragState.current;
    const anim = marqueeAnim.current;
    if (!drag || !anim || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    if (!drag.dragged && Math.abs(dx) > 6) {
      drag.dragged = true;
      suppressNextClick.current = true;
      pauseBrieflyForInteraction();
      anim.pause();
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (!drag.dragged) return;
    const deltaMs = (-dx / drag.loopWidth) * marqueeDurationMs;
    const next = normalizeMarqueeTime(drag.startTime + deltaMs, marqueeDurationMs);
    anim.currentTime = next;
    const idx = Math.floor((next / marqueeDurationMs) * works.length) % works.length;
    if (idx !== activeSlide.current) {
      activeSlide.current = idx;
      setActive(idx);
    }
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragState.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.dragged && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragState.current = null;
  }

  return (
    <section
      ref={sectionRef}
      className="home-section home-surface-alt home-work-carousel"
      aria-labelledby="home-work-title"
      aria-roledescription={hasSlides ? 'carousel' : undefined}
      onFocusCapture={(event) => {
        if (event.target instanceof HTMLElement && event.target.matches(':focus-visible')) {
          setFocusPaused(true);
        }
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusPaused(false);
      }}
    >
      <div className="home-wrap">
        <div className="home-work-heading" ref={entranceRef}>
          <div>
            <SectionLabel>Selected Work</SectionLabel>
            <h2 id="home-work-title">From brief to real-world results.</h2>
          </div>
          {hasSlides && (
            <div
              className="home-work-controls"
              onMouseEnter={() => setHoverPaused(true)}
              onMouseLeave={() => setHoverPaused(false)}
            >
              <button
                className="home-work-control"
                type="button"
                aria-label="Previous project"
                aria-controls="home-work-track"
                onClick={() => moveTo(active - 1)}
              >
                <MoveLeft size={19} aria-hidden="true" />
              </button>
              <button
                className="home-work-control"
                type="button"
                aria-label="Next project"
                aria-controls="home-work-track"
                onClick={() => moveTo(active + 1)}
              >
                <MoveRight size={19} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* The slider runs edge to edge; the heading and footer stay on the content grid. */}
      <div
        ref={(node) => {
          viewportRef.current = node;
          entranceRef(node);
        }}
        className="home-work-viewport"
        data-reduced-motion={!useGpuMarquee && hasSlides ? 'true' : undefined}
        tabIndex={hasSlides ? 0 : undefined}
        onKeyDown={handleTrackKey}
        onScroll={syncReducedMotionSlide}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClickCapture={(event) => {
          if (!suppressNextClick.current) return;
          suppressNextClick.current = false;
          event.preventDefault();
        }}
      >
        <ul
          id="home-work-track"
          ref={track}
          className="home-work-slides"
          aria-label="Selected case studies"
        >
          {renderedWorks.map((work, index) => {
            const isClone = index >= works.length;
            const titleId = 'home-project-title-' + index;
            const imageSrc = work.image
              ? (LEGACY_WORK_IMAGES[work.image] ?? work.image)
              : WORK_IMAGE_FALLBACK;
            const tagline =
              work.tagline &&
              (work.tagline.length > 100 ? work.tagline.slice(0, 100) + '...' : work.tagline);

            return (
              <li
                className="home-work-slide"
                key={isClone ? `${work.slug}-clone` : work.slug}
                aria-hidden={isClone ? true : undefined}
              >
                <Link
                  to={`/works/${work.slug}`}
                  className="home-work-project home-rounded"
                  aria-labelledby={isClone ? undefined : titleId}
                  tabIndex={isClone ? -1 : undefined}
                  onMouseEnter={() => {
                    marqueeAnim.current?.pause();
                    setHoverPaused(true);
                  }}
                  onMouseLeave={() => setHoverPaused(false)}
                >
                  <div className="home-work-project-image">
                    {work.category && (
                      <span className="home-work-project-category">{work.category}</span>
                    )}
                    <img
                      src={imageSrc}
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
                  <div className="home-work-project-info">
                    <div>
                      {work.client && (
                        <p className="home-work-project-client">
                          <Building2 size={14} aria-hidden="true" />
                          <span>{work.client}</span>
                        </p>
                      )}
                      {isClone ? (
                        <p className="home-work-card-title font-display font-bold">{work.title}</p>
                      ) : (
                        <h3 id={titleId} className="home-work-card-title">
                          {work.title}
                        </h3>
                      )}
                      {tagline && <p className="home-work-project-summary">{tagline}</p>}
                    </div>
                    <span className="home-work-project-link">
                      View case study
                      <span className="home-work-project-arrow" aria-hidden="true">
                        <ArrowUpRight size={16} />
                      </span>
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="home-wrap">
        <div className="home-work-footer">
          {hasSlides && (
            <div className="home-work-progress" role="group" aria-label="Choose a project">
              {works.map((work, index) => (
                <button
                  key={work.slug}
                  type="button"
                  className="home-work-progress-step"
                  aria-label={'Show ' + work.title}
                  aria-current={index === active ? 'true' : undefined}
                  aria-controls="home-work-track"
                  onClick={() => moveTo(index)}
                />
              ))}
            </div>
          )}
          <ActionLink
            action={{ label: 'Explore all case studies', url: '/works' }}
            className="home-text-link home-work-browse"
          />
        </div>
      </div>
    </section>
  );
}

// Each API response updates HomePage state; memoizing the heavy sections keeps one response
// from re-rendering (and re-measuring) the whole page.
const TechnologyStack = memo(TechnologyStackSection);
const ContactForm = memo(ContactFormSection);
const HomeWorkCarousel = memo(HomeWorkCarouselSection);
const TestimonialsSection = memo(TestimonialsSectionBase);
const NO_TECH_ITEMS: TechItem[] = [];

export function HomePage() {
  const { openLeadDrawer } = useLeadDrawer();
  const prefersReducedMotion = useReducedMotion();
  const entranceRef = useEntrances();
  const { hash } = useLocation();
  // Off-screen sections skip rendering until needed, except when the visit targets a section
  // (e.g. /#contact), where every section must have its real height for the jump to land.
  const [lazySections] = useState(() => !hash);
  const processListRef = useRef<HTMLOListElement>(null);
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
  const selectedWorks = useMemo(
    () => works.filter((work) => work.category?.trim().toLowerCase() === 'iot').slice(0, 7),
    [works],
  );
  const countryItems = countries?.items ?? DEFAULT_COUNTRIES;
  const countryRegions = useMemo(() => groupCountriesByRegion(countryItems), [countryItems]);
  // The breakdown bar runs from the largest region to the smallest.
  const spreadRegions = useMemo(
    () => [...countryRegions].sort((a, b) => b.countries.length - a.countries.length),
    [countryRegions],
  );
  const steps = process?.steps ?? PROCESS_STEPS;
  useProcessTrack(processListRef, !prefersReducedMotion, steps.length);
  const principles = process?.principles ?? DEFAULT_PRINCIPLES;
  const phone = contact?.phone || '+880 1701-754390';
  const email = contact?.email || 'hello@zaynco.com';

  return (
    <div className={lazySections ? 'zayn-home home-lazy-sections' : 'zayn-home'}>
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

      <section id="hero" className="home-hero" aria-labelledby="home-title">
        <HeroMotion
          poster={
            hero?.poster && hero.poster !== '/hero-poster.jpg' ? hero.poster : DEFAULT_HERO_POSTER
          }
          start={heroReady}
        />
        <div className="home-hero-stage">
          <div className="home-wrap home-hero-content">
            <div className="home-hero-copy" data-hero-ready={heroReady ? '' : undefined}>
              {/* <SectionLabel>
                {hero?.label && hero.label !== 'Home'
                  ? hero.label
                  : 'Software Engineering & Digital Strategy'}
              </SectionLabel> */}
              <h1 id="home-title">
                {activeRotatingLine ? (
                  <>
                    <span className="home-hero-static-line">{staticHeroLine}</span>
                    <span className="home-hero-rotating-wrap" aria-live="off">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={activeRotatingLine.text}
                          initial={
                            prefersReducedMotion
                              ? false
                              : { y: 20, opacity: 0, filter: 'blur(8px)' }
                          }
                          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                          exit={
                            prefersReducedMotion
                              ? undefined
                              : { y: -20, opacity: 0, filter: 'blur(8px)' }
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.4,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="home-hero-rotating-line"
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
              <p className="home-hero-description">
                {hero?.subtitle ||
                  'Zaynco is a transnational software engineering and digital agency. We combine robust system architecture, premium interactive design, and performance growth strategy to build platforms that scale.'}
              </p>
              <div className="home-actions">
                <button
                  className="home-button home-button-accent"
                  type="button"
                  onClick={() => openLeadDrawer('Web Development')}
                >
                  Start your project{' '}
                  <MoveRight className="home-action-arrow" size={19} aria-hidden="true" />
                </button>
                <ActionLink
                  action={{
                    label: hero?.cta_primary?.label || 'Explore services',
                    url: hero?.cta_primary?.url || '/services',
                  }}
                  className="home-button home-button-outline"
                />
              </div>
            </div>
          </div>
          <div className="home-hero-controls">
            <a
              href="#services"
              className="home-hero-control home-hero-scroll"
              aria-label="Skip to services"
            >
              <MoveDown size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
        {stats.length > 0 && (
          <div className="home-wrap">
            <CountUpStats stats={stats} entranceRef={entranceRef} start={heroReady} />
          </div>
        )}
      </section>

      <section
        id="services"
        className="home-section home-services"
        aria-labelledby="home-services-title"
      >
        <div className="home-wrap home-services-layout">
          <div ref={entranceRef} className="home-services-intro">
            <SectionLabel>{serviceCopy?.label || 'What We Do'}</SectionLabel>
            <h2 id="home-services-title">
              {getSectionTitle(serviceCopy?.h2_lines, 'Services That Move Businesses Forward')}
            </h2>
            <p>
              {serviceCopy?.desc ||
                'End-to-end digital solutions, from strategy through execution.'}
            </p>
            <ActionLink
              action={{ label: serviceCopy?.link_label || 'View all services', url: '/services' }}
              className="home-text-link"
            />
            <div className="home-services-cta">
              <p className="home-services-cta-count">
                <strong>{String(currentServices.length).padStart(2, '0')}</strong>
                <span>specialist services under one delivery team</span>
              </p>
              <p>Not sure which service fits? Tell us what you are building and we will map it.</p>
              <button
                className="home-button home-button-accent"
                type="button"
                onClick={() => openLeadDrawer()}
              >
                Start your project{' '}
                <MoveRight className="home-action-arrow" size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
          <ol className="home-service-entrances home-services-list">
            {currentServices.map((service, index) => {
              const Icon = HOME_SERVICE_ICONS.get(service.slug) ?? Globe;
              const technologies = getServiceTechnologies(service);
              return (
                <li key={service.slug} ref={entranceRef}>
                  <Link
                    to={'/services/' + service.slug}
                    className="home-service-item"
                    onPointerMove={(event) => {
                      const card = event.currentTarget;
                      const rect = card.getBoundingClientRect();
                      card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
                      card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
                    }}
                  >
                    <span className="home-service-item-head">
                      <span className="home-icon-tile home-service-item-icon">
                        <Icon size={22} aria-hidden="true" />
                      </span>
                      <span className="home-service-item-num" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </span>
                    {service.category && (
                      <span className="home-service-item-category">{service.category}</span>
                    )}
                    <h3 className="home-service-card-title">{service.title}</h3>
                    <p>{service.tagline || service.shortDesc || service.short_desc}</p>
                    {technologies.length > 0 && (
                      <span className="home-service-item-tech">
                        <span className="sr-only">Technologies: </span>
                        {technologies.slice(0, 3).map((name) => (
                          <span key={name} className="home-service-item-chip">
                            {name}
                          </span>
                        ))}
                        {technologies.length > 3 && (
                          <span className="home-service-item-chip home-service-item-more">
                            +{technologies.length - 3}
                            <span className="sr-only"> more</span>
                          </span>
                        )}
                      </span>
                    )}
                    <span className="home-service-item-foot">
                      Explore service
                      <span className="home-service-item-arrow">
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {selectedWorks.length > 0 && (
        <HomeWorkCarousel works={selectedWorks} entranceRef={entranceRef} />
      )}

      <section id="about" className="home-section home-about" aria-labelledby="home-about-title">
        <div className="home-wrap home-split">
          <div className="home-about-figure">
            <figure ref={entranceRef} className="home-about-image">
              <img
                src={about?.image || '/img/home-about.webp'}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                <Globe size={22} aria-hidden="true" />
                <div>
                  <strong>{about?.card?.title || 'Global-First Operations'}</strong>
                  <span>{about?.card?.sub || 'Distributed teams serving clients worldwide'}</span>
                </div>
              </figcaption>
            </figure>
          </div>
          <div ref={entranceRef} className="home-about-copy">
            <SectionLabel>{about?.label || 'About Zaynco'}</SectionLabel>
            <h2 id="home-about-title">
              {getSectionTitle(about?.h2_lines, 'Transparency, Trust, and Results.')}
            </h2>
            <div
              className="home-rich-copy"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(
                  about?.p1 ||
                    '<p>Zaynco is a global software engineering and digital agency serving enterprise clients and growing brands across North America, Europe, and Asia.</p>',
                ),
              }}
            />
            <div
              className="home-rich-copy"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(
                  about?.p2 ||
                    '<p>Our distributed team works across time zones and follows a shared development process, so you can collaborate with us from wherever you work.</p>',
                ),
              }}
            />
            <ul className="home-values">
              {(
                about?.value_chips ?? ['Transparency', 'Persistence', 'Mutual Trust', 'Integrity']
              ).map((value, index) => {
                const ValueIcon = VALUE_ICONS[value.trim().toLowerCase()] ?? BadgeCheck;
                return (
                  <li key={value} style={{ '--home-stagger': index } as React.CSSProperties}>
                    <span className="home-icon-tile home-value-icon">
                      <ValueIcon size={18} aria-hidden="true" />
                    </span>
                    {value}
                  </li>
                );
              })}
            </ul>
            <ActionLink
              action={{ label: 'Meet Zaynco', url: '/about' }}
              className="home-text-link"
            />
          </div>
        </div>
        {countryItems.length > 0 && (
          <div className="home-wrap">
            <div ref={entranceRef} className="home-countries">
              <div className="home-countries-intro">
                <SectionLabel>{countries?.label || 'Global Footprint'}</SectionLabel>
                <h3>{countries?.h2 || 'Countries We Worked In'}</h3>
                <p>
                  {countries?.intro ||
                    'Delivering software and product solutions across international borders.'}
                </p>
                <dl className="home-countries-stats">
                  <div>
                    <dt>Countries served</dt>
                    <dd>{countryItems.length}</dd>
                  </div>
                  <div>
                    <dt>Regions</dt>
                    <dd>{countryRegions.length}</dd>
                  </div>
                </dl>
                <div className="home-countries-spread">
                  <p className="home-countries-spread-label">Spread across regions</p>
                  <div className="home-countries-spread-bar" aria-hidden="true">
                    {spreadRegions.map(({ region, countries: regionCountries }, index) => (
                      <span
                        key={region}
                        style={
                          {
                            flexGrow: regionCountries.length,
                            '--region-shade': REGION_SHADES[index % REGION_SHADES.length],
                            '--home-stagger': index,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </div>
                  <ul className="home-countries-spread-legend">
                    {spreadRegions.map(({ region, countries: regionCountries }, index) => (
                      <li
                        key={region}
                        style={
                          {
                            '--region-shade': REGION_SHADES[index % REGION_SHADES.length],
                          } as React.CSSProperties
                        }
                      >
                        <span>{region}</span>
                        <strong>{regionCountries.length}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <ul className="home-countries-regions">
                {countryRegions.map(({ region, countries: regionCountries }) => (
                  <li key={region} className="home-countries-region">
                    <p className="home-countries-region-head">
                      <span>{region}</span>
                      <span className="home-countries-region-count">{regionCountries.length}</span>
                    </p>
                    <ul>
                      {regionCountries.map((country) => (
                        <li
                          key={country.name}
                          style={{ '--home-stagger': country.index } as React.CSSProperties}
                        >
                          <span className="home-countries-flag">
                            {country.flag && (
                              <img
                                src={country.flag}
                                loading="lazy"
                                decoding="async"
                                alt=""
                                width="24"
                                height="24"
                              />
                            )}
                          </span>
                          {country.name}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      <section
        id="process"
        className="home-section home-surface-alt"
        aria-labelledby="home-process-title"
      >
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head home-process-head">
            <div>
              <SectionLabel>{process?.label || 'How We Work'}</SectionLabel>
              <h2 id="home-process-title">
                {getSectionTitle(process?.h2_lines, 'A Process Built for Results')}
              </h2>
            </div>
            <p>
              {process?.desc ||
                'From the first conversation to launch and beyond, you know what we’re building and what comes next.'}
            </p>
          </div>
          <ol
            ref={processListRef}
            className="home-steps"
            style={{ '--step-count': steps.length } as React.CSSProperties}
          >
            {steps.map((step, index) => {
              const Icon =
                PROCESS_STEPS.find(({ title }) => title === step.title)?.icon ?? ClipboardList;
              return (
                <li key={step.title} className="home-step">
                  <span className="home-step-marker" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.75} />
                  </span>
                  <div ref={entranceRef} className="home-step-body">
                    <span className="home-step-num">
                      Step {step.num || String(index + 1).padStart(2, '0')}
                    </span>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          {principles.length > 0 && (
            <div ref={entranceRef} className="home-principles-block">
              <div className="home-principles-head">
                <h3>Principles we work by</h3>
              </div>
              <ul className="home-principle-list">
                {principles.map((principle, index) => {
                  const Icon = PRINCIPLE_ICONS[principle.title] ?? CheckCircle2;
                  return (
                    <li
                      key={principle.title}
                      className="home-principle-item"
                      style={{ '--home-stagger': index } as React.CSSProperties}
                    >
                      <div className="home-principle-item-top">
                        <span
                          className="home-icon-tile home-principle-item-icon"
                          aria-hidden="true"
                        >
                          <Icon size={20} strokeWidth={1.75} />
                        </span>
                        <span className="home-principle-item-num" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h4>{principle.title}</h4>
                      <p>{principle.desc}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </section>

      <TechnologyStack
        entranceRef={entranceRef}
        copy={tech}
        items={techItems ?? tech?.items ?? NO_TECH_ITEMS}
        categories={
          techCategories.length ? techCategories : (tech?.categories ?? DEFAULT_TECH_CATEGORIES)
        }
      />

      <TestimonialsSection entranceRef={entranceRef} />

      <section className="home-cta" aria-labelledby="home-cta-title">
        <div ref={entranceRef} className="home-wrap home-cta-inner">
          <div>
            <SectionLabel>{cta?.label || 'Ready to Start?'}</SectionLabel>
            <h2 id="home-cta-title">
              {getSectionTitle(cta?.h2_lines, 'Let’s Create Something Great Together')}
            </h2>
            <p>{cta?.desc || 'Tell us what you’re building and where you’d like to take it.'}</p>
          </div>
          <div className="home-actions">
            {(
              cta?.buttons ?? [
                { label: 'Build Your Project Brief', url: '/brief' },
                { label: 'Our Company Profile', url: '/profile' },
              ]
            ).map((action, index) => (
              <ActionLink
                key={action.url}
                action={action}
                className={
                  'home-button ' + (index === 0 ? 'home-button-accent' : 'home-button-outline')
                }
              />
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="home-section" aria-labelledby="home-contact-title">
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head">
            <div>
              <SectionLabel>{contact?.label || 'Get In Touch'}</SectionLabel>
              <h2 id="home-contact-title">{contact?.h2 || 'Let’s Talk'}</h2>
            </div>
            <div>
              <p>
                Have a project in mind or need a dedicated engineering team? Reach out directly or
                build a custom brief.
              </p>
              <ActionLink
                action={{
                  label: contact?.brief_link?.label || 'Use Project Brief Builder',
                  url: contact?.brief_link?.url || '/brief',
                }}
                className="home-text-link"
                icon={<ClipboardList size={17} aria-hidden="true" />}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <aside className="lg:col-span-5 home-contact-panel" aria-label="Direct contact">
              <img
                src={contact?.image || '/img/home-contact.webp'}
                alt=""
                loading="lazy"
                decoding="async"
                className="home-contact-panel-texture"
              />
              <p className="home-contact-panel-label">Direct channels</p>
              <ul className="home-contact-panel-channels">
                <li>
                  <a href={'mailto:' + email} className="home-contact-panel-link">
                    <span className="home-contact-panel-icon">
                      <Mail size={18} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="home-contact-panel-meta">Email us</span>
                      <strong>{email}</strong>
                    </span>
                    <ArrowUpRight
                      size={18}
                      aria-hidden="true"
                      className="home-contact-panel-arrow"
                    />
                  </a>
                </li>
                <li>
                  <a
                    href={'tel:' + phone.replace(/[^\d+]/g, '')}
                    className="home-contact-panel-link"
                  >
                    <span className="home-contact-panel-icon">
                      <Phone size={18} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="home-contact-panel-meta">Call direct</span>
                      <strong>{phone}</strong>
                    </span>
                    <ArrowUpRight
                      size={18}
                      aria-hidden="true"
                      className="home-contact-panel-arrow"
                    />
                  </a>
                </li>
              </ul>

              <p className="home-contact-panel-label">Engineering hubs</p>
              <ul className="home-contact-panel-offices">
                {(contact?.offices ?? DEFAULT_OFFICES).map(({ h, a }) => (
                  <li key={h}>
                    <MapPin size={18} aria-hidden="true" />
                    <span>
                      <strong>{h}</strong>
                      <span>{a}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <p className="home-contact-panel-foot">
                <Globe size={16} aria-hidden="true" />
                Asia · Europe · Worldwide
              </p>
            </aside>

            <div className="lg:col-span-7">
              <ContactForm services={currentServices} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
