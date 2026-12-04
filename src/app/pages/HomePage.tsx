import * as Accordion from '@radix-ui/react-accordion';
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
import { fetchPublicJson } from '../lib/publicData';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  ChartNoAxesCombined,
  Check,
  CheckCircle2,
  CircuitBoard,
  ClipboardList,
  CodeXml,
  Compass,
  Globe,
  Mail,
  MapPin,
  MoveDown,
  MoveLeft,
  MoveRight,
  PanelsTopLeft,
  Pause,
  Phone,
  Play,
  Rocket,
  ScanLine,
  Shapes,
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
const HERO_CONTENT_TIMEOUT_MS = 1800;
// Roughly when the hero copy's entrance settles; the video and counters start after it.
const HERO_ENTRANCE_SETTLE_MS = 650;
const HOME_PAGE_CACHE_KEY = 'zaynco:home-page';
const HERO_FONTS = ['700 48px "Bricolage Grotesque"', '400 16px "DM Sans"'];

function parseHomePage(page: PageData | undefined) {
  if (typeof page?.content_json === 'string') {
    try {
      page.content_json = JSON.parse(page.content_json) as HomeContent;
    } catch {
      page.content_json = undefined;
    }
  }
  return page;
}

// The last CMS copy is kept locally so a repeat visit can show the hero on its first frame.
function readCachedHomePage(): { page: PageData; raw: string } | undefined {
  try {
    const raw = window.localStorage.getItem(HOME_PAGE_CACHE_KEY);
    return raw ? { page: JSON.parse(raw) as PageData, raw } : undefined;
  } catch {
    return undefined;
  }
}

const HERO_FONT_FAMILIES = ['Bricolage Grotesque', 'DM Sans'];

// fonts.check() also returns true before the stylesheet declares a family, so look for a
// loaded face of each family instead.
function heroFontsLoaded() {
  if (typeof document === 'undefined' || !document.fonts) return true;
  const loaded = new Set<string>();
  document.fonts.forEach((face) => {
    if (face.status === 'loaded') loaded.add(face.family.replace(/["']/g, ''));
  });
  return HERO_FONT_FAMILIES.every((family) => loaded.has(family));
}

// The Google Fonts stylesheet loads asynchronously, so wait for it before asking for the
// hero's fonts; otherwise the heading could swap fonts in the middle of its entrance.
function waitForHeroFonts(): Promise<unknown> {
  if (!document.fonts) return Promise.resolve();
  const loadFonts = () => Promise.all(HERO_FONTS.map((font) => document.fonts.load(font)));
  const sheet = document.querySelector<HTMLLinkElement>(
    'link[rel="stylesheet"][href*="fonts.googleapis.com"]',
  );
  if (!sheet || sheet.media !== 'print') return loadFonts();
  return new Promise((resolve) => sheet.addEventListener('load', resolve, { once: true })).then(
    loadFonts,
  );
}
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

function SectionLabel({ children }: { children: string }) {
  return <p className="home-kicker">{children}</p>;
}

function useHomeEntrances(): RefCallback<HTMLElement> {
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

type StatItem = { end: number; suffix?: string; label: string };

const STAT_COUNT_MS = 1700;
const STAT_STAGGER_MS = 120;

function getStatDecimals(end: number) {
  return String(end).split('.')[1]?.length ?? 0;
}

function formatStat(value: number, end: number, suffix = '') {
  return value.toFixed(getStatDecimals(end)) + suffix;
}

function easeOutQuart(progress: number) {
  return 1 - Math.pow(1 - progress, 4);
}

function HomeStats({
  stats,
  entranceRef,
  start,
}: {
  stats: StatItem[];
  entranceRef: RefCallback<HTMLElement>;
  start: boolean;
}) {
  const listRef = useRef<HTMLDListElement | null>(null);
  const played = useRef(false);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const signature = stats.map(({ end, suffix }) => `${end}${suffix ?? ''}`).join('|');

  const setListRef = useCallback(
    (node: HTMLDListElement | null) => {
      listRef.current = node;
      return entranceRef(node);
    },
    [entranceRef],
  );

  // The counters have no React children, so React never overwrites the frames written here.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const counters = [...list.querySelectorAll<HTMLElement>('[data-stat-end]')].map((node) => ({
      node,
      end: Number(node.dataset.statEnd),
      suffix: node.dataset.statSuffix ?? '',
    }));
    const showFinal = () => {
      for (const { node, end, suffix } of counters) node.textContent = formatStat(end, end, suffix);
    };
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

    for (const { node, end, suffix } of counters) node.textContent = formatStat(0, end, suffix);
    if (!start) return;
    let frame = 0;
    let delay = 0;
    let startedAt = 0;
    const tick = (now: number) => {
      startedAt ||= now;
      let running = false;
      counters.forEach(({ node, end, suffix }, index) => {
        const elapsed = now - startedAt - index * STAT_STAGGER_MS;
        const progress = Math.min(1, Math.max(0, elapsed / STAT_COUNT_MS));
        if (progress < 1) running = true;
        node.textContent = formatStat(end * easeOutQuart(progress), end, suffix);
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
        }, HERO_ENTRANCE_SETTLE_MS);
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
  }, [prefersReducedMotion, signature, start]);

  return (
    <dl ref={setListRef} className="home-stats">
      {stats.map(({ end, suffix, label }) => {
        const finalValue = `${end}${suffix ?? ''}`;
        return (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <span className="home-stat-value" aria-hidden="true">
                <span className="home-stat-sizer">{finalValue}</span>
                <span
                  className="home-stat-count"
                  data-stat-end={end}
                  data-stat-suffix={suffix ?? ''}
                />
              </span>
              <span className="sr-only">{finalValue}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

// Fills the process connectors and highlights each marker as the reading line passes it.
function useProcessProgress(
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
  const pausedByUser = useRef(false);
  const [motionEnabled, setMotionEnabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [videoFailed, setVideoFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [lightweight] = useState(prefersLightweightMedia);
  const [playAllowed, setPlayAllowed] = useState(false);
  const showVideo = motionEnabled && !videoFailed && !lightweight;

  // Keep the poster up while the hero copy enters, so video decoding doesn't compete with it.
  useEffect(() => {
    if (!start || playAllowed) return;
    const timer = window.setTimeout(() => setPlayAllowed(true), HERO_ENTRANCE_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [start, playAllowed]);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function syncPreference() {
      setMotionEnabled(!preference.matches);
      setReady(false);
      setPlaying(false);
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
        if (entry.isIntersecting && !pausedByUser.current) {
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

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    pausedByUser.current = !video.paused;
    if (pausedByUser.current) {
      video.pause();
    } else {
      void video.play().catch(() => {});
    }
  }

  return (
    <>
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
            onCanPlay={() => setReady(true)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setVideoFailed(true)}
          />
        ) : (
          <img src={poster} alt="" width="1280" height="720" fetchPriority="high" />
        )}
      </div>
      <div className="home-hero-controls">
        {showVideo && ready && (
          <button
            className="home-hero-control"
            type="button"
            onClick={togglePlayback}
            aria-label={playing ? 'Pause background animation' : 'Play background animation'}
            title={playing ? 'Pause background animation' : 'Play background animation'}
          >
            {playing ? (
              <Pause size={17} aria-hidden="true" />
            ) : (
              <Play size={17} aria-hidden="true" />
            )}
          </button>
        )}
        <a
          href="#services"
          className="home-hero-control home-hero-scroll"
          aria-label="Skip to services"
        >
          <MoveDown size={18} aria-hidden="true" />
        </a>
      </div>
    </>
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
        <div
          className="flex flex-wrap justify-center gap-2 mb-10"
          role="group"
          aria-label="Filter technologies"
        >
          {filters.map((filter) => {
            const isActive = currentFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(filter.id)}
                className="home-tech-filter relative px-4 py-2 home-rounded font-mono-z text-[0.62rem] uppercase tracking-wider cursor-pointer"
              >
                {isActive && (
                  <motion.span
                    layoutId="home-tech-filter-pill"
                    className="home-tech-filter-pill"
                    transition={{ type: 'spring', stiffness: 520, damping: 42, mass: 0.9 }}
                    aria-hidden="true"
                  />
                )}
                <span className="relative">{filter.label}</span>
              </button>
            );
          })}
        </div>
        <div
          key={currentFilter}
          id="home-tech-results"
          ref={entranceRef}
          className="flex flex-wrap justify-center gap-2.5 sm:gap-3.5"
        >
          {filtered.map((tech, index) => (
            <div
              key={tech.name}
              className="home-tech-card w-[108px] h-[48px] sm:w-[154px] sm:h-[58px] flex items-center justify-center home-rounded p-2 sm:p-2.5 flex-shrink-0 bg-white border border-[var(--home-line)] overflow-hidden group transition-all duration-200 hover:border-[var(--home-blue)]"
              style={{ animationDelay: `${Math.min(index, 12) * 16}ms` }}
            >
              {tech.logo ? (
                <img
                  src={tech.logo}
                  alt={tech.name}
                  title={tech.name}
                  className="max-w-[90%] max-h-[88%] object-contain scale-[1.38] transition-transform duration-200 group-hover:scale-[1.46]"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span
                  className="w-[90%] h-[88%] flex items-center justify-center [&>svg]:w-full [&>svg]:h-full scale-[1.25]"
                  style={{ color: tech.color }}
                  title={tech.name}
                >
                  {getTechLogo(tech.name, tech.color || '#2776ea')}
                </span>
              )}
            </div>
          ))}
        </div>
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
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-2"
            style={{
              background: 'rgba(39, 118, 234, 0.12)',
              border: '1px solid rgba(39, 118, 234, 0.35)',
              color: 'var(--home-accent-text)',
            }}
          >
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
          {turnstileSiteKey && (
            <Turnstile siteKey={turnstileSiteKey} onToken={setToken} size="compact" />
          )}
          {errors && (
            <p className="home-form-error" role="alert">
              {Object.values(errors).join(' ')}
            </p>
          )}
          <div className="pt-1">
            <button
              type="submit"
              className="home-button home-button-accent w-full sm:w-auto"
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
  const [userPaused, setUserPaused] = useState(false);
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
  const shouldPlay =
    useGpuMarquee &&
    inView &&
    !userPaused &&
    !hoverPaused &&
    !focusPaused &&
    !interactionPaused;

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
      [
        { transform: 'translate3d(0, 0, 0)' },
        { transform: 'translate3d(-50%, 0, 0)' },
      ],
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
        normalizeMarqueeTime(Number(anim.currentTime ?? 0), marqueeDurationMs) /
        marqueeDurationMs;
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
      Math.abs(deltaSlots) === 1
        ? (currentSlot + deltaSlots) * stepMs
        : targetIndex * stepMs;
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
              {!prefersReducedMotion && (
                <button
                  className="home-work-control"
                  type="button"
                  aria-pressed={userPaused}
                  aria-label={userPaused ? 'Play project carousel' : 'Pause project carousel'}
                  onClick={() => setUserPaused((paused) => !paused)}
                >
                  {userPaused ? (
                    <Play size={17} aria-hidden="true" />
                  ) : (
                    <Pause size={17} aria-hidden="true" />
                  )}
                </button>
              )}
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
                        {work.client && <p className="home-work-project-client">{work.client}</p>}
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
                        View Case Study{' '}
                        <MoveRight className="home-action-arrow" size={17} aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <ActionLink
          action={{ label: 'Explore all case studies', url: '/works' }}
          className="home-text-link home-work-browse"
        />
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
  const entranceRef = useHomeEntrances();
  const { hash } = useLocation();
  // Off-screen sections skip rendering until needed, except when the visit targets a section
  // (e.g. /#contact), where every section must have its real height for the jump to land.
  const [lazySections] = useState(() => !hash);
  const processListRef = useRef<HTMLOListElement>(null);
  const [cachedPage] = useState(readCachedHomePage);
  const [pageData, setPageData] = useState<PageData | undefined>(() =>
    parseHomePage(cachedPage?.page),
  );
  const [services, setServices] = useState<ServicePreview[]>([]);
  const [works, setWorks] = useState<WorkPreview[]>([]);
  const [techItems, setTechItems] = useState<TechItem[]>();
  const [techCategories, setTechCategories] = useState<{ id: string; label: string }[]>([]);
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [contentReady, setContentReady] = useState(() => Boolean(cachedPage));
  const [fontsReady, setFontsReady] = useState(heroFontsLoaded);
  const heroReady = contentReady && fontsReady;
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const onError = (error: unknown) => {
      if (!signal.aborted) console.error(error);
    };
    fetchPublicJson<PageData>('/api/pages/home')
      .then((page) => {
        if (signal.aborted) return;
        const raw = JSON.stringify(page);
        // Unchanged since the cached copy: skip a full-page re-render during the entrance.
        if (raw !== cachedPage?.raw) {
          try {
            window.localStorage.setItem(HOME_PAGE_CACHE_KEY, raw);
          } catch {
            // Storage can be full or disabled; the page still works without the cache.
          }
          setPageData(parseHomePage(page));
        }
      })
      .catch(onError)
      .finally(() => {
        if (!signal.aborted) setContentReady(true);
      });
    waitForHeroFonts()
      .catch(() => {})
      .then(() => {
        if (!signal.aborted) setFontsReady(true);
      });
    // Fall back to the built-in copy and fonts if the CMS or font service is slow.
    const heroFallback = window.setTimeout(() => {
      setContentReady(true);
      setFontsReady(true);
    }, HERO_CONTENT_TIMEOUT_MS);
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
    return () => {
      controller.abort();
      window.clearTimeout(heroFallback);
    };
  }, [cachedPage]);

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
  const steps = process?.steps ?? PROCESS_STEPS;
  useProcessProgress(processListRef, !prefersReducedMotion, steps.length);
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
          <HeroMotion
            poster={
              hero?.poster && hero.poster !== '/hero-poster.jpg' ? hero.poster : DEFAULT_HERO_POSTER
            }
            start={heroReady}
          />
        </div>
        {stats.length > 0 && (
          <div className="home-wrap">
            <HomeStats stats={stats} entranceRef={entranceRef} start={heroReady} />
          </div>
        )}
      </section>

      <section id="services" className="home-section" aria-labelledby="home-services-title">
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head">
            <div>
              <SectionLabel>{serviceCopy?.label || 'What We Do'}</SectionLabel>
              <h2 id="home-services-title">
                {getSectionTitle(serviceCopy?.h2_lines, 'Services That Move Businesses Forward')}
              </h2>
            </div>
            <div>
              <p>
                {serviceCopy?.desc ||
                  'End-to-end digital solutions, from strategy through execution.'}
              </p>
              <ActionLink
                action={{ label: serviceCopy?.link_label || 'View all services', url: '/services' }}
                className="home-text-link"
              />
            </div>
          </div>
          <div className="home-service-entrances grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {currentServices.map((service) => {
              const Icon = HOME_SERVICE_ICONS.get(service.slug) ?? Globe;
              return (
                <Link
                  key={service.slug}
                  ref={entranceRef}
                  to={'/services/' + service.slug}
                  className="block h-full no-underline text-inherit home-rounded focus-visible:outline-2"
                >
                  <div
                    className="home-feature-card relative home-rounded p-6 group overflow-hidden h-full flex flex-col justify-between transition-all duration-300"
                    style={
                      {
                        '--service-accent': 'var(--home-accent-text)',
                      } as React.CSSProperties
                    }
                  >
                    <div className="relative z-10">
                      <div className="flex items-start justify-between gap-3 mb-6">
                        <span className="home-icon-tile w-12 h-12">
                          <Icon size={22} aria-hidden="true" />
                        </span>
                        <ArrowUpRight
                          size={17}
                          aria-hidden="true"
                          className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          style={{ color: 'var(--home-text)' }}
                        />
                      </div>

                      <h3 className="home-service-card-title font-display font-bold mb-2.5 transition-colors duration-200">
                        {service.title}
                      </h3>
                      <p
                        className="text-[0.875rem] leading-relaxed mb-6"
                        style={{ color: 'var(--home-muted)', lineHeight: '1.6' }}
                      >
                        {service.tagline || service.shortDesc || service.short_desc}
                      </p>
                    </div>

                    <div
                      className="relative z-10 flex items-center gap-1.5 font-mono-z text-[0.65rem] uppercase tracking-widest pt-4 group-hover:gap-2.5 transition-all duration-200"
                      style={{
                        borderTop: '1px solid var(--home-rule, var(--home-line))',
                        color: 'var(--home-text)',
                      }}
                    >
                      Explore Service <MoveRight size={16} aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {selectedWorks.length > 0 && (
        <HomeWorkCarousel works={selectedWorks} entranceRef={entranceRef} />
      )}

      <section id="about" className="home-section home-about" aria-labelledby="home-about-title">
        <div className="home-wrap home-split">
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
              ).map((value, index) => (
                <li key={value} style={{ '--home-stagger': index } as React.CSSProperties}>
                  <Check size={14} aria-hidden="true" />
                  {value}
                </li>
              ))}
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
              <div>
                <SectionLabel>{countries?.label || 'Global Footprint'}</SectionLabel>
                <h3>{countries?.h2 || 'Countries We Worked In'}</h3>
                <p>
                  {countries?.intro ||
                    'Delivering software and product solutions across international borders.'}
                </p>
              </div>
              <ul>
                {countryItems.map((country, index) => (
                  <li
                    key={country.name}
                    style={{ '--home-stagger': index } as React.CSSProperties}
                  >
                    {country.flag && (
                      <img
                        src={country.flag}
                        loading="lazy"
                        decoding="async"
                        alt=""
                        width="22"
                        height="15"
                      />
                    )}
                    {country.name}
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
        <div className="home-wrap home-process-grid">
          <div ref={entranceRef} className="home-process-intro">
            <SectionLabel>{process?.label || 'How We Work'}</SectionLabel>
            <h2 id="home-process-title">
              {getSectionTitle(process?.h2_lines, 'A Process Built for Results')}
            </h2>
            <p>
              {process?.desc ||
                'From the first conversation to launch and beyond, you know what we’re building and what comes next.'}
            </p>
            {principles.length > 0 && (
              <Accordion.Root type="multiple" className="home-principles">
                {principles.map((principle, index) => (
                  <Accordion.Item key={index} value={String(index)} className="home-principle">
                    <Accordion.Header asChild>
                      <h3>
                        <Accordion.Trigger className="home-principle-trigger">
                          <span>{principle.title}</span>
                          <span className="home-principle-icon" aria-hidden="true" />
                        </Accordion.Trigger>
                      </h3>
                    </Accordion.Header>
                    <Accordion.Content className="home-principle-content">
                      <p>{principle.desc}</p>
                    </Accordion.Content>
                  </Accordion.Item>
                ))}
              </Accordion.Root>
            )}
          </div>
          <ol ref={processListRef} className="home-process-list">
            {steps.map((step, index) => {
              const Icon =
                PROCESS_STEPS.find(({ title }) => title === step.title)?.icon ?? ClipboardList;
              return (
                <li key={step.title}>
                  <span className="home-icon-tile home-process-marker" aria-hidden="true">
                    <Icon size={19} />
                  </span>
                  <div ref={entranceRef} className="home-process-card">
                    <div className="home-process-card-heading">
                      <span aria-hidden="true">
                        {step.num || String(index + 1).padStart(2, '0')}
                      </span>
                      <h3>{step.title}</h3>
                    </div>
                    <p>{step.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>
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
            <div className="lg:col-span-5 flex flex-col gap-5">
              {/* Direct Contact Channels */}
              <div
                className="home-rounded p-6 space-y-3"
                style={{
                  background: 'var(--home-card)',
                  border: '1px solid var(--home-line)',
                }}
              >
                <span
                  className="font-mono-z text-[0.65rem] uppercase tracking-[0.18em] block mb-2"
                  style={{ color: 'var(--home-accent-text)' }}
                >
                  Direct Channels
                </span>
                <a
                  href={'mailto:' + email}
                  className="group flex items-center justify-between gap-3 p-3.5 home-rounded border transition-all duration-200 hover:border-[#2776ea]/50"
                  style={{
                    background: 'var(--home-paper)',
                    borderColor: 'var(--home-line)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="home-icon-tile w-10 h-10">
                      <Mail size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span
                        className="block text-[0.7rem] font-mono-z uppercase tracking-wider"
                        style={{ color: 'var(--home-muted)' }}
                      >
                        Email Us
                      </span>
                      <strong
                        className="block text-sm font-semibold truncate"
                        style={{ color: 'var(--home-text)' }}
                      >
                        {email}
                      </strong>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                    className="flex-shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: 'var(--home-accent-text)' }}
                  />
                </a>

                <a
                  href={'tel:' + phone.replace(/[^\d+]/g, '')}
                  className="group flex items-center justify-between gap-3 p-3.5 home-rounded border transition-all duration-200 hover:border-[#2776ea]/50"
                  style={{
                    background: 'var(--home-paper)',
                    borderColor: 'var(--home-line)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="home-icon-tile w-10 h-10">
                      <Phone size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span
                        className="block text-[0.7rem] font-mono-z uppercase tracking-wider"
                        style={{ color: 'var(--home-muted)' }}
                      >
                        Call Direct
                      </span>
                      <strong
                        className="block text-sm font-semibold truncate"
                        style={{ color: 'var(--home-text)' }}
                      >
                        {phone}
                      </strong>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                    className="flex-shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: 'var(--home-accent-text)' }}
                  />
                </a>
              </div>

              {/* Engineering Hubs */}
              <div
                className="home-rounded p-6 space-y-4"
                style={{
                  background: 'var(--home-card)',
                  border: '1px solid var(--home-line)',
                }}
              >
                <span
                  className="font-mono-z text-[0.65rem] uppercase tracking-[0.18em] block"
                  style={{ color: 'var(--home-accent-text)' }}
                >
                  Engineering Hubs
                </span>
                {(contact?.offices ?? DEFAULT_OFFICES).map(({ h, a }) => (
                  <div key={h} className="flex items-start gap-3">
                    <span className="home-icon-tile w-9 h-9 mt-0.5">
                      <MapPin size={16} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold" style={{ color: 'var(--home-text)' }}>
                        {h}
                      </h3>
                      <p
                        className="text-xs leading-relaxed mt-1"
                        style={{ color: 'var(--home-muted)' }}
                      >
                        {a}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Global Presence Banner */}
              <div
                className="relative home-rounded overflow-hidden flex-1 min-h-[168px] flex items-center justify-center p-6"
                style={{
                  border: '1px solid var(--home-line)',
                  background: 'var(--home-paper)',
                }}
              >
                <img
                  src={contact?.image || '/img/home-contact.webp'}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover opacity-15"
                />
                <div className="relative z-10 text-center">
                  <Globe
                    size={30}
                    className="mx-auto mb-2.5 text-[var(--home-accent-text)]"
                    aria-hidden="true"
                  />
                  <div className="font-mono-z text-[0.68rem] uppercase tracking-[0.2em] text-[var(--home-text)]">
                    Asia · Europe · Worldwide
                  </div>
                  <p className="text-xs text-[var(--home-muted)] mt-1">
                    Cross-border engineering hubs serving clients globally
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactForm services={currentServices} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
