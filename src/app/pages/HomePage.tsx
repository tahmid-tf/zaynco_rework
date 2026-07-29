import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { motion, useInView, AnimatePresence } from 'motion/react';
import heroVideo from '../../assets/zaynco-video.mp4';
import { useLeadDrawer } from '../components/LeadDrawer';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Globe2,
  Zap,
  Mail,
  Phone,
  MapPin,
  FileText,
  Database,
  Smartphone,
  Cloud,
  Terminal,
  LineChart,
  Cpu,
  Code2,
  Megaphone,
  TrendingUp,
} from 'lucide-react';
import {
  SERVICES,
  PRODUCTS,
  TiltCard,
  useCounter,
  SectionLabel,
  SEO,
  getSoothingColor,
} from '../_shared';
import { getTechLogo } from './techLogos';
import { Turnstile } from '../components/Turnstile';
import { useLeadSubmit } from '../lib/useLeadSubmit';
import type { LeadPayload } from '../lib/leads';
import { TestimonialsSection } from '../components/TestimonialsSection';

// ── Particle Canvas ───────────────────────────────────────────────────────────

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return; // no particles

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    type P = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      size: number;
      life: number;
      maxLife: number;
      v: boolean;
    };
    const spawn = (): P => ({
      x: Math.random() * canvas.width,
      y: canvas.height * (0.3 + Math.random() * 0.7),
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(Math.random() * 0.6 + 0.2),
      alpha: 0,
      size: Math.random() * 2 + 0.5,
      life: 0,
      maxLife: Math.random() * 140 + 80,
      v: Math.random() > 0.5,
    });
    const ps: P[] = Array.from({ length: 70 }, () => {
      const p = spawn();
      p.life = Math.floor(Math.random() * p.maxLife);
      return p;
    });
    let id: number;
    let running = true;

    const animate = () => {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of ps) {
        p.x += p.vx;
        p.y += p.vy;
        p.life++;
        const r = p.life / p.maxLife;
        p.alpha = r < 0.2 ? r / 0.2 : r > 0.7 ? (1 - r) / 0.3 : 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.v ? '107,53,255' : '0,232,255'},${p.alpha * 0.55})`;
        ctx.fill();
        if (p.life >= p.maxLife) Object.assign(p, { ...spawn(), x: Math.random() * canvas.width });
      }
      id = requestAnimationFrame(animate);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        running = entry.isIntersecting;
        if (running) {
          id = requestAnimationFrame(animate);
        } else {
          cancelAnimationFrame(id);
        }
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

// ── Wireframe Globe ───────────────────────────────────────────────────────────

function WireframeGlobe() {
  return (
    <div
      aria-hidden="true"
      className="relative w-[380px] h-[380px] md:w-[460px] md:h-[460px]"
      style={{ animation: 'floatUp 6s ease-in-out infinite' }}
    >
      <div
        className="absolute inset-0 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, #2776ea 0%, #00E8FF 40%, transparent 70%)',
        }}
      />
      <div style={{ perspective: '680px' }} className="absolute inset-6">
        <div
          style={{
            transformStyle: 'preserve-3d',
            animation: 'globeSpin 30s linear infinite',
            width: '100%',
            height: '100%',
            position: 'relative',
          }}
        >
          {[0, 30, 60, 90, 120, 150].map((a, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                inset: 0,
                border: `1px solid rgba(39,118,234,${0.12 + (i % 3) * 0.08})`,
                borderRadius: '50%',
                transform: `rotateY(${a}deg)`,
              }}
            />
          ))}
          {([-60, -35, 0, 35, 60] as const).map((lat, i) => {
            const cos = Math.abs(Math.cos((lat * Math.PI) / 180));
            const sz = cos * 100;
            const off = (100 - sz) / 2;
            const z = Math.sin((lat * Math.PI) / 180) * 190;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  width: `${sz}%`,
                  height: `${sz}%`,
                  top: `${off}%`,
                  left: `${off}%`,
                  border: `${lat === 0 ? 1.5 : 1}px solid rgba(0,232,255,${lat === 0 ? 0.55 : 0.18})`,
                  borderRadius: '50%',
                  transform: `translateZ(${z}px)`,
                }}
              />
            );
          })}
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            height: '1.5px',
            background:
              'linear-gradient(90deg,transparent,rgba(0,232,255,0.7) 40%,rgba(39,118,234,0.7) 60%,transparent)',
            animation: 'scanLine 4s ease-in-out infinite',
            pointerEvents: 'none',
          }}
        />
      </div>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: '#00E8FF',
            animation: 'pulseGlow 2.2s ease-in-out infinite',
          }}
        />
      </div>
      <div
        className="absolute inset-[-22px] rounded-full"
        style={{ border: '1px dashed var(--border)', animation: 'orbitSpin 18s linear infinite' }}
      >
        <div
          style={{
            position: 'absolute',
            top: '8%',
            right: '6%',
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: '#2776ea',
            boxShadow: '0 0 12px #2776ea',
          }}
        />
      </div>
    </div>
  );
}

// ── Stat Counter ──────────────────────────────────────────────────────────────

function StatCounter({ end, suffix, label }: { end: number; suffix?: string; label: string }) {
  const { count, ref } = useCounter(end);
  return (
    <div ref={ref} className="text-center">
      <div
        className="font-display text-5xl md:text-6xl font-bold"
        style={{ color: 'var(--foreground)' }}
      >
        {count}
        {suffix}
      </div>
      <div
        className="font-mono-z text-[0.68rem] font-bold uppercase tracking-[0.22em] mt-2"
        style={{ color: 'var(--muted-foreground)' }}
      >
        {label}
      </div>
    </div>
  );
}

// ── Process Step ──────────────────────────────────────────────────────────────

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

function ProcessStep({
  step,
  index,
  total,
}: {
  step: (typeof PROCESS_STEPS)[0];
  index: number;
  total: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: 30 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ delay: index * 0.12, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex gap-6 items-start"
    >
      <div className="flex flex-col items-center flex-shrink-0">
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center font-mono-z text-xs font-bold"
          style={{
            border: '1px solid rgba(39,118,234,0.45)',
            background: 'var(--border)',
            color: '#2776ea',
          }}
        >
          {step.num}
        </div>
        {index < total - 1 && (
          <div
            className="w-px flex-1 mt-3 min-h-[48px]"
            style={{
              background: 'linear-gradient(to bottom, rgba(39,118,234,0.4), rgba(39,118,234,0.03))',
            }}
          />
        )}
      </div>
      <div className="pb-10">
        <h3 className="font-display text-xl font-bold mb-2" style={{ color: 'var(--foreground)' }}>
          {step.title}
        </h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
          {step.desc}
        </p>
      </div>
    </motion.div>
  );
}

const TECH_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'mobile', label: 'Mobile Apps' },
  { id: 'database', label: 'Database' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'ai', label: 'AI' },
  { id: 'marketing', label: 'Digital Marketing' },
];

interface TechItem {
  name: string;
  categories: string[];
  color: string;
  logo?: string;
}

const STATS = [
  { end: 120, suffix: '+', label: 'Projects Delivered' },
  { end: 99, suffix: '%+', label: 'Client Retention' },
  { end: 50, suffix: '+', label: 'Happy Clients' },
  { end: 18, suffix: '-Hour', label: 'Daily Coverage' },
];

const getCategoryIcon = (catId: string) => {
  switch (catId) {
    case 'analytics':
      return LineChart;
    case 'database':
      return Database;
    case 'ai':
      return Cpu;
    case 'mobile':
      return Smartphone;
    case 'backend':
      return Terminal;
    case 'frontend':
      return Code2;
    case 'marketing':
      return Megaphone;
    default:
      return Code2;
  }
};

// ── Home Page ─────────────────────────────────────────────────────────────────

function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduce] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    if (reduce) return;
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.1 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <video
      ref={ref}
      src={heroVideo}
      poster="/hero-poster.jpg"
      muted
      loop
      playsInline
      autoPlay={!reduce}
      preload={reduce ? 'none' : 'metadata'}
      aria-hidden="true"
      className="w-full h-full object-cover"
    />
  );
}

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

export function HomePage() {
  const [pageData, setPageData] = useState<any>(null);

  const rawCountries = pageData?.content_json?.countries?.items ?? DEFAULT_COUNTRIES;

  const duplicatedCountries = (() => {
    if (!rawCountries || rawCountries.length === 0) return [];
    const repeats = Math.max(4, Math.ceil(24 / rawCountries.length));
    const list: any[] = [];
    for (let i = 0; i < repeats; i++) {
      list.push(...rawCountries);
    }
    return list;
  })();

  const rotatingLines = pageData?.content_json?.hero?.rotating_lines || [
    { text: 'Systems That Scale.', gradient: 'linear-gradient(135deg, #2776ea 0%, #00E8FF 100%)' },
    {
      text: 'Marketing That Converts.',
      gradient: 'linear-gradient(135deg, #FF5E62 0%, #FF9966 100%)',
    },
    {
      text: 'Devices That Connect.',
      gradient: 'linear-gradient(135deg, #F2994A 0%, #F2C94C 100%)',
    },
    { text: 'Brands That Stick.', gradient: 'linear-gradient(135deg, #A855F7 0%, #EC4899 100%)' },
    { text: 'Data You Can Trust.', gradient: 'linear-gradient(135deg, #11B981 0%, #34D399 100%)' },
    {
      text: 'Products That Comply.',
      gradient: 'linear-gradient(135deg, #0D9488 0%, #2DD4BF 100%)',
    },
  ];

  const rotationInterval = pageData?.content_json?.hero?.rotation_interval || 5000;

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!rotatingLines || rotatingLines.length === 0) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % rotatingLines.length);
    }, rotationInterval);
    return () => clearInterval(interval);
  }, [rotatingLines, rotationInterval]);

  const { openLeadDrawer } = useLeadDrawer();
  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>('dark');
  const [activeCategory, setActiveCategory] = useState('all');
  const [techData, setTechData] = useState<any[] | null>(null);
  const [techCategories, setTechCategories] = useState<any[]>([]);
  const [dbServices, setDbServices] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/categories/public/tech_stacks')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTechCategories(data);
      })
      .catch(console.error);
    fetch('/api/pages/home')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch((err) => console.error('Failed to fetch home page data:', err));
    fetch('/api/services')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setDbServices(data);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    fetch('/api/tech-stack')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTechData(data);
      })
      .catch((err) => console.error('Failed to fetch tech stack:', err));
  }, []);

  const { state, submit } = useLeadSubmit();
  const [token, setToken] = useState('');
  const [hf, setHf] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    service: '',
    message: '',
    website: '',
  });
  const [turnstileSiteKey, setTurnstileSiteKey] = useState('');
  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data: any) => {
        if (data.turnstileEnabled === '1' || data.turnstileEnabled === 'true') {
          setTurnstileSiteKey(
            data.turnstileSiteKey || import.meta.env.VITE_TURNSTILE_SITE_KEY || '',
          );
        }
      })
      .catch(console.error);
  }, []);

  const onHomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit({
      source: 'home',
      name: `${hf.firstName} ${hf.lastName}`.trim(),
      email: hf.email,
      phone: hf.phone,
      service: hf.service,
      message: hf.message,
      consent: true,
      token,
      website: hf.website,
    });
  };

  // Tech stack source: /api/tech-stack (managed in dashboard).
  const techItems: TechItem[] = (techData || []).map((t: any) => ({
    name: t.name,
    color: t.color || '#2776ea',
    logo: t.logo || '',
    categories: Array.isArray(t.categories)
      ? t.categories
      : String(t.categories || '')
          .split(',')
          .map((s: string) => s.trim())
          .filter(Boolean),
  }));

  const displayedTechCats =
    techCategories.length > 0
      ? [
          { id: 'all', label: 'All Technologies' },
          ...techCategories
            .filter((cat) => techItems.some((item) => item.categories.includes(cat.slug)))
            .map((cat) => ({ id: cat.slug, label: cat.name })),
        ]
      : TECH_CATEGORIES.filter(
          (cat) => cat.id === 'all' || techItems.some((item) => item.categories.includes(cat.id)),
        );

  const filteredTechItems = (
    activeCategory === 'all'
      ? techItems
      : techItems.filter((item) => item.categories.includes(activeCategory))
  )
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));

  useEffect(() => {
    const update = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setResolvedTheme(isDark ? 'dark' : 'light');
    };
    update();
    const obs = new MutationObserver(update);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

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

  const servicesToRender = (dbServices.length > 0 ? dbServices : SERVICES).map((s) => {
    const staticSvc = SERVICES.find((item) => item.slug === s.slug);
    return {
      ...s,
      title: s.title,
      tagline: s.tagline,
      shortDesc: s.shortDesc || s.short_desc,
      accent: s.accent,
      icon: staticSvc ? staticSvc.icon : Globe2,
    };
  });

  return (
    <>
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

      {/* Background glow spots */}
      <div className="absolute top-[10%] left-[-15%] w-[60vw] h-[60vw] ambient-glow-1 pointer-events-none z-0" />
      <div className="absolute top-[45%] right-[-15%] w-[50vw] h-[50vw] ambient-glow-2 pointer-events-none z-0" />
      <div className="absolute bottom-[5%] left-[10%] w-[50vw] h-[50vw] ambient-glow-1 pointer-events-none z-0" />

      {/* ═══ HERO */}
      <section
        id="hero"
        className="relative min-h-screen flex items-center overflow-hidden z-10 pt-16"
      >
        {/* Background video loop */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-100">
          <HeroVideo />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06080F]/60 via-transparent to-[#06080F]" />
        </div>

        <div className="relative max-w-5xl mx-auto px-5 lg:px-8 flex flex-col items-center justify-center text-center py-20 w-full z-10">
          <div className="flex flex-col items-center pt-8">
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="font-display font-bold leading-[1.05] tracking-tight flex flex-col items-center text-center w-full"
              style={{ fontSize: 'clamp(1.7rem, 6.5vw, 5.5rem)' }}
            >
              <div className="overflow-hidden mb-2 md:mb-3">
                <motion.span
                  initial={{ y: 110, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.25,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="block pb-2 md:pb-3"
                  style={{ color: '#ffffff' }}
                >
                  We Architect
                </motion.span>
              </div>
              <div
                className="relative w-full flex items-center justify-center overflow-visible mb-2 md:mb-3 whitespace-nowrap"
                style={{ minHeight: '1.2em' }}
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activeIndex}
                    initial={{ y: 20, opacity: 0, filter: 'blur(8px)' }}
                    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                    exit={{ y: -20, opacity: 0, filter: 'blur(8px)' }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-1/2 -translate-x-1/2 block text-center w-max px-4"
                    style={{
                      background: rotatingLines[activeIndex].gradient,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  >
                    {rotatingLines[activeIndex].text}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.78 }}
              className="text-base md:text-[1.05rem] leading-relaxed max-w-2xl mx-auto mt-7 mb-10"
              style={{ color: '#7B8CC4', lineHeight: '1.75' }}
            >
              {pageData?.content_json?.hero?.subtitle ||
                'Zaynco is a transnational software engineering and digital agency. We combine robust system architecture, premium interactive design, and performance growth strategy to build platforms that scale.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.95 }}
              className="flex flex-wrap gap-4 justify-center"
            >
              <button
                onClick={() => openLeadDrawer('Web Development')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-display font-semibold text-sm transition-all duration-300 hover:gap-3.5 hover:shadow-2xl cursor-pointer"
                style={{
                  background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
                  color: '#fff',
                  boxShadow: '0 8px 32px rgba(39,118,234,0.4)',
                }}
              >
                Start Your Project <ArrowRight size={15} aria-hidden="true" />
              </button>
              <Link
                to={pageData?.content_json?.hero?.cta_primary?.url || '/services'}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-display font-semibold text-sm transition-all duration-300 hover:bg-white/10"
                style={{ border: '1px solid rgba(255, 255, 255, 0.25)', color: '#ffffff' }}
              >
                {pageData?.content_json?.hero?.cta_primary?.label || 'Explore Services'}
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator bump */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center pointer-events-none">
          <div className="relative w-[180px] h-[40px] flex items-end justify-center">
            {/* The SVG curve */}
            <svg
              width="180"
              height="40"
              viewBox="0 0 180 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute bottom-0 left-0"
            >
              <path d="M0 40H180C140 40 130 0 90 0C50 0 40 40 0 40Z" fill="var(--background)" />
            </svg>

            {/* Mouse scroll icon */}
            <div
              className="relative z-10 w-[18px] h-[30px] rounded-full border flex justify-center p-1.5 mb-1.5"
              style={{ borderColor: 'var(--foreground)', opacity: 0.6 }}
            >
              <motion.div
                animate={{
                  y: [0, 8, 0],
                }}
                transition={{
                  duration: 1.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="w-1 h-2 rounded-full"
                style={{ backgroundColor: 'var(--foreground)' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ═══ SERVICES PREVIEW */}
      <section id="services" className="py-24 md:py-32 relative">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="mb-16">
            <SectionLabel>
              {pageData?.content_json?.services_preview?.label || 'Value-Driven Solutions'}
            </SectionLabel>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2
                  className="font-display font-bold"
                  style={{
                    fontSize: 'clamp(2rem, 4.5vw, 3.4rem)',
                    color: 'var(--foreground)',
                    lineHeight: 1.1,
                  }}
                >
                  Engineering Solutions <br />
                  <span
                    style={{
                      background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  >
                    Engineered for Measurable Impact
                  </span>
                </h2>
              </div>
              <p
                className="max-w-sm text-sm leading-relaxed md:text-right"
                style={{ color: 'var(--muted-foreground)' }}
              >
                {pageData?.content_json?.services_preview?.desc ||
                  'We do not just deliver features — we engineer scalable systems that lower operating costs, boost customer conversion, and accelerate business growth.'}
              </p>
            </div>
          </div>

          {/* Upgraded Benefit-Driven Service Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {servicesToRender.map((s, i) => (
              <motion.div
                key={s.slug}
                className="h-full"
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.07, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link to={`/services/${s.slug}`} className="block h-full group">
                  <TiltCard
                    className="relative rounded-3xl p-7 h-full flex flex-col justify-between transition-all duration-500 overflow-hidden"
                    style={{
                      background: 'var(--card)',
                      border: '1px solid var(--border)',
                      backdropFilter: 'blur(16px)',
                      boxShadow: '0 10px 30px -15px rgba(0,0,0,0.3)',
                    }}
                  >
                    {/* Glowing radial accent background */}
                    <div
                      className="absolute -top-24 -right-24 w-60 h-60 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none blur-3xl"
                      style={{ background: s.accent }}
                    />

                    <div>
                      {/* Top Header Row: Category Badge + Icon */}
                      <div className="flex items-center justify-between mb-6">
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110"
                          style={{
                            background: `radial-gradient(circle at 30% 30%, ${s.accent}30, ${s.accent}10)`,
                            border: `1px solid ${s.accent}45`,
                            boxShadow: `0 8px 20px -6px ${s.accent}30`,
                          }}
                        >
                          <s.icon size={22} style={{ color: s.accent }} />
                        </div>
                        <span
                          className="px-3 py-1 rounded-full font-mono-z text-[0.65rem] tracking-wider font-semibold uppercase"
                          style={{
                            background: `${s.accent}12`,
                            color: getSoothingColor(s.accent, resolvedTheme === 'dark'),
                            border: `1px solid ${s.accent}30`,
                          }}
                        >
                          {s.category || 'Engineering'}
                        </span>
                      </div>

                      {/* Card Title & Tagline */}
                      <h3
                        className="font-display text-xl font-bold mb-2 group-hover:text-primary transition-colors flex items-center justify-between"
                        style={{ color: 'var(--foreground)' }}
                      >
                        <span>{s.title}</span>
                        <ChevronRight
                          size={18}
                          className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300"
                          style={{ color: s.accent }}
                        />
                      </h3>
                      <p
                        className="text-xs font-medium mb-6 leading-relaxed"
                        style={{ color: getSoothingColor(s.accent, resolvedTheme === 'dark') }}
                      >
                        {s.tagline}
                      </p>

                      {/* 4 Core Value Pillars */}
                      <div className="space-y-4 pt-4 border-t border-white/10 text-xs">
                        {/* 1. What is it */}
                        <div>
                          <div className="font-semibold text-[0.7rem] uppercase tracking-wider mb-1 flex items-center gap-1.5 opacity-80" style={{ color: 'var(--foreground)' }}>
                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.accent }} />
                            What It Is
                          </div>
                          <p className="leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
                            {s.whatIsIt || s.shortDesc}
                          </p>
                        </div>

                        {/* 2. Who Needs It */}
                        <div>
                          <div className="font-semibold text-[0.7rem] uppercase tracking-wider mb-1 flex items-center gap-1.5 opacity-80" style={{ color: 'var(--foreground)' }}>
                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.accent }} />
                            Who Needs It
                          </div>
                          <p className="leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
                            {s.whoNeedsIt}
                          </p>
                        </div>

                        {/* 3. Why Choose Us */}
                        <div>
                          <div className="font-semibold text-[0.7rem] uppercase tracking-wider mb-1 flex items-center gap-1.5 opacity-80" style={{ color: 'var(--foreground)' }}>
                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.accent }} />
                            Why Choose Zaynco
                          </div>
                          <p className="leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
                            {s.whyChooseUs}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Expected Outcome Pill */}
                    <div className="mt-6 pt-4 border-t border-white/10">
                      <div
                        className="p-3 rounded-2xl flex items-center gap-3 transition-colors duration-300 group-hover:border-opacity-60"
                        style={{
                          background: `${s.accent}0d`,
                          border: `1px solid ${s.accent}25`,
                        }}
                      >
                        <div
                          className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                          style={{ background: `${s.accent}20` }}
                        >
                          <TrendingUp size={14} style={{ color: s.accent }} />
                        </div>
                        <div>
                          <div className="text-[0.65rem] uppercase tracking-wider font-bold" style={{ color: getSoothingColor(s.accent, resolvedTheme === 'dark') }}>
                            Expected Outcome
                          </div>
                          <div className="text-xs font-semibold" style={{ color: 'var(--foreground)' }}>
                            {s.expectedOutcome}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Hover Border */}
                    <div
                      className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                      style={{ boxShadow: `inset 0 0 0 1.5px ${s.accent}60` }}
                    />
                  </TiltCard>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Bottom Conversion CTA Banner */}
          <div
            className="rounded-3xl p-8 md:p-10 text-center relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6"
            style={{
              background: 'linear-gradient(135deg, rgba(39,118,234,0.12), rgba(0,232,255,0.06))',
              border: '1px solid rgba(39,118,234,0.3)',
              backdropFilter: 'blur(16px)',
            }}
          >
            <div className="text-left max-w-xl">
              <h3 className="font-display text-2xl md:text-3xl font-bold mb-2" style={{ color: 'var(--foreground)' }}>
                Need a Custom Software Solution?
              </h3>
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
                Schedule a 30-minute free technical consultation with our Vilnius & Dhaka engineering leads.
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <button
                onClick={() => openLeadDrawer()}
                className="px-7 py-3.5 rounded-full font-display font-semibold text-sm transition-all duration-300 hover:scale-105 shadow-lg shadow-primary/25 cursor-pointer"
                style={{ background: 'linear-gradient(135deg,#2776ea,#00E8FF)', color: '#ffffff' }}
              >
                Book Technical Strategy Call
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ ABOUT */}
      <section id="about" className="pt-24 pb-0 md:pt-32 md:pb-0 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'transparent' }}
        />
        <div className="relative max-w-7xl mx-auto px-5 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center mb-20">
            <div>
              <SectionLabel>{pageData?.content_json?.about?.label || 'About Zaynco'}</SectionLabel>
              <h2
                className="font-display font-bold mb-6"
                style={{
                  fontSize: 'clamp(2rem,4vw,3rem)',
                  color: 'var(--foreground)',
                  lineHeight: 1.1,
                }}
              >
                {pageData?.content_json?.about?.h2_lines ? (
                  <>
                    {pageData.content_json.about.h2_lines.map((line: string, i: number) => (
                      <div key={i}>
                        {i === 1 ? (
                          <span
                            style={{
                              background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                              WebkitBackgroundClip: 'text',
                              WebkitTextFillColor: 'transparent',
                              backgroundClip: 'text',
                            }}
                          >
                            {line}
                          </span>
                        ) : (
                          line
                        )}
                      </div>
                    ))}
                  </>
                ) : (
                  <>
                    Transparency, Trust,
                    <br />
                    and Results.
                  </>
                )}
              </h2>
              {pageData?.content_json?.about?.p1 ? (
                <div
                  className="text-[0.95rem] leading-relaxed mb-5 content-rich"
                  style={{ color: 'var(--muted-foreground)', lineHeight: '1.78' }}
                  dangerouslySetInnerHTML={{ __html: pageData.content_json.about.p1 }}
                />
              ) : (
                <p
                  className="text-[0.95rem] leading-relaxed mb-5"
                  style={{ color: 'var(--muted-foreground)', lineHeight: '1.78' }}
                >
                  Zaynco Solution is a global-first software engineering and digital agency.
                  Operating with a fully integrated, distributed cross-border model, we deploy
                  premium technology solutions for enterprise clients and scaling brands across
                  North America, Europe, and Asia.
                </p>
              )}
              {pageData?.content_json?.about?.p2 ? (
                <div
                  className="text-[0.95rem] leading-relaxed mb-9 content-rich"
                  style={{ color: 'var(--muted-foreground)', lineHeight: '1.78' }}
                  dangerouslySetInnerHTML={{ __html: pageData.content_json.about.p2 }}
                />
              ) : (
                <p
                  className="text-[0.95rem] leading-relaxed mb-9"
                  style={{ color: 'var(--muted-foreground)', lineHeight: '1.78' }}
                >
                  By leveraging async-first communication pipelines, strict compliance standards,
                  and unified development frameworks, we serve as an agile, borderless technology
                  partner that adapts to your time zone.
                </p>
              )}
              <div className="grid grid-cols-2 gap-3">
                {(
                  pageData?.content_json?.about?.value_chips || [
                    'Transparency',
                    'Persistence',
                    'Mutual Trust',
                    'Integrity',
                  ]
                ).map((v: string) => (
                  <div
                    key={v}
                    className="flex items-center gap-2.5 text-sm"
                    style={{ color: 'var(--muted-foreground)' }}
                  >
                    <div
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ background: '#2776ea' }}
                    />{' '}
                    {v}
                  </div>
                ))}
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div
                className="aspect-square max-w-sm mx-auto rounded-3xl overflow-hidden relative"
                style={{ border: '1px solid var(--border)' }}
              >
                <img
                  src={pageData?.content_json?.about?.image || '/img/home-about.webp'}
                  alt="Zaynco team"
                  width="600"
                  height="600"
                  loading="lazy"
                  className="w-full h-full object-cover"
                  style={{ opacity: 0.65 }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(145deg,rgba(39,118,234,0.1) 0%,transparent 100%)',
                  }}
                />
                <div
                  className="absolute bottom-5 left-4 right-4 rounded-xl px-4 py-3 flex items-center gap-3"
                  style={{
                    background: 'var(--card)',
                    backdropFilter: 'blur(14px)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <Globe2 size={14} style={{ color: '#2776ea', flexShrink: 0 }} />
                  <div>
                    <div
                      className="font-mono-z text-[0.65rem]"
                      style={{ color: 'var(--foreground)' }}
                    >
                      {pageData?.content_json?.about?.card?.title || 'Global-First Operations'}
                    </div>
                    <div
                      className="font-mono-z text-[0.6rem]"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      {pageData?.content_json?.about?.card?.sub ||
                        'Distributed teams serving clients worldwide'}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12"
            style={{
              borderTop: '1px solid var(--border)',
              borderBottom: '1px solid var(--border)',
            }}
          >
            {(pageData?.content_json?.stats || STATS).map((s: any) => (
              <StatCounter key={s.label} end={s.end} suffix={s.suffix} label={s.label} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ COUNTRIES WE WORKED IN (Auto-Scrolling Marquee) */}
      <section
        className="py-12 md:py-16 relative overflow-hidden border-b"
        style={{ borderColor: 'var(--border)' }}
      >
        {/* Ambient radial background glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(39,118,234,0.03) 0%, transparent 70%)',
          }}
        />

        <div className="max-w-7xl mx-auto px-5 lg:px-8 mb-8 text-center">
          <SectionLabel>
            {pageData?.content_json?.countries?.label || 'Global Footprint'}
          </SectionLabel>
          <h2 className="font-display text-2xl md:text-4xl font-bold mb-3 text-[var(--foreground)]">
            {pageData?.content_json?.countries?.h2 || 'Countries We Worked In'}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-[var(--muted-foreground)] max-w-xl mx-auto">
            {pageData?.content_json?.countries?.intro ||
              'Delivering high-performance software engineering, enterprise portals, and product solutions across international borders.'}
          </p>
        </div>

        {/* Marquee Wrapper with soft edge gradient masks & pause-on-hover */}
        <div className="relative w-full overflow-hidden marquee-container py-1">
          {/* Left & Right edge gradient fade masks */}
          <div
            className="absolute inset-y-0 left-0 w-16 sm:w-36 pointer-events-none z-10"
            style={{
              background:
                'linear-gradient(to right, var(--background) 0%, transparent 100%)',
            }}
          />
          <div
            className="absolute inset-y-0 right-0 w-16 sm:w-36 pointer-events-none z-10"
            style={{
              background:
                'linear-gradient(to left, var(--background) 0%, transparent 100%)',
            }}
          />

          {/* Continuous looping marquee track */}
          <div className="marquee-track-partners">
            {duplicatedCountries.map((country: any, idx: number) => {
              const flagUrl = country.flag || country.img || country.image || country.logo;
              return (
                <div
                  key={`${country.name || 'country'}-${idx}`}
                  className="px-6 py-3.5 rounded-2xl flex items-center gap-3.5 flex-shrink-0 transition-all duration-300 group/card relative select-none"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  {/* Hover accent glow */}
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 50%, rgba(39,118,234,0.1) 0%, transparent 80%)',
                      border: '1px solid rgba(39,118,234,0.35)',
                      boxShadow: '0 8px 24px rgba(39,118,234,0.12)',
                    }}
                  />

                  {flagUrl && (
                    <div className="w-8 h-5 rounded overflow-hidden flex-shrink-0 border border-white/10 shadow-sm bg-black/20 flex items-center justify-center">
                      <img
                        src={flagUrl}
                        alt={country.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-300"
                      />
                    </div>
                  )}

                  <span className="font-display font-bold text-xs md:text-sm text-[var(--foreground)] group-hover/card:text-primary transition-colors duration-200 tracking-wide">
                    {country.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ PROCESS */}
      <section id="process" className="py-24 md:py-32 relative">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          {/* Top Section Header */}
          <div className="mb-16 md:mb-20 max-w-3xl">
            <SectionLabel>{pageData?.content_json?.process?.label || 'How We Work'}</SectionLabel>
            <h2
              className="font-display font-bold mb-6"
              style={{
                fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)',
                color: 'var(--foreground)',
                lineHeight: 1.1,
              }}
            >
              {pageData?.content_json?.process?.h2_lines ? (
                <>
                  {pageData.content_json.process.h2_lines.map((line: string, i: number) => (
                    <div key={i}>
                      {i === 1 ? (
                        <span
                          style={{
                            background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                          }}
                        >
                          {line}
                        </span>
                      ) : (
                        line
                      )}
                    </div>
                  ))}
                </>
              ) : (
                <>
                  A Process Built{' '}
                  <span
                    style={{
                      background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  >
                    for Results
                  </span>
                </>
              )}
            </h2>
            <p
              className="text-[0.98rem] leading-relaxed max-w-2xl"
              style={{ color: 'var(--muted-foreground)', lineHeight: '1.8' }}
            >
              {pageData?.content_json?.process?.desc ||
                'Five proven phases that take your idea from first concept to a digital product and a growth engine — backed by strict engineering and delivery principles.'}
            </p>
          </div>

          {/* Synchronized 2-Column Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
            {/* Column 1: Execution Phases */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-8 pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <div className="w-2.5 h-2.5 rounded-full bg-[#2776ea] animate-pulse" />
                <h3 className="font-mono-z font-bold text-xs uppercase tracking-[0.22em] text-[var(--foreground)]">
                  Execution Phases
                </h3>
              </div>

              <div className="space-y-4">
                {(pageData?.content_json?.process?.steps || PROCESS_STEPS).map(
                  (step: any, i: number, arr: any[]) => (
                    <ProcessStep key={step.num || i} step={step} index={i} total={arr.length} />
                  ),
                )}
              </div>
            </div>

            {/* Column 2: Delivery Principles */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-8 pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <div className="w-2.5 h-2.5 rounded-full bg-[#00E8FF] animate-pulse" />
                <h3 className="font-mono-z font-bold text-xs uppercase tracking-[0.22em] text-[var(--foreground)]">
                  Delivery Principles
                </h3>
              </div>

              <div className="space-y-4">
                {(
                  pageData?.content_json?.process?.principles || [
                    {
                      title: 'Secure by Design',
                      desc: 'Every build starts with security in mind — protecting the platform, customer data, and campaign telemetry from day one.',
                    },
                    {
                      title: 'Quality at Every Release',
                      desc: 'Code and marketing assets undergo rigorous peer review and testing — proven, never just shipped on hope.',
                    },
                    {
                      title: 'Built to Scale',
                      desc: 'Architectures engineered to handle compound growth — more users, higher concurrency, and expanding data needs.',
                    },
                    {
                      title: 'Clear at Every Step',
                      desc: 'Transparent milestones and metrics delivered on schedule. Zero black boxes in technical or growth execution.',
                    },
                  ]
                ).map((p: any, idx: number) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1, duration: 0.5 }}
                    className="p-6 rounded-2xl border relative overflow-hidden group/p flex gap-4 items-start transition-all duration-300"
                    style={{
                      background: 'var(--card)',
                      borderColor: 'var(--border)',
                      backdropFilter: 'blur(16px)',
                    }}
                  >
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-primary/10 border border-primary/25 text-primary text-xs font-mono-z font-bold flex-shrink-0 group-hover/p:bg-primary group-hover/p:text-white transition-all duration-300 shadow-sm">
                      0{idx + 1}
                    </div>
                    <div>
                      <h4 className="font-display text-base font-bold text-[var(--foreground)] mb-1.5 group-hover/p:text-primary transition-colors duration-200">
                        {p.title}
                      </h4>
                      <p className="text-xs sm:text-[0.85rem] leading-relaxed text-[var(--muted-foreground)]">
                        {p.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ INTERACTIVE TECH STACK SECTION */}
      <section
        className="py-24 md:py-32 relative overflow-hidden"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="mb-16">
            <SectionLabel>Technology Stack</SectionLabel>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <h2
                className="font-display font-bold"
                style={{
                  fontSize: 'clamp(2rem, 4.5vw, 3.4rem)',
                  color: 'var(--foreground)',
                  lineHeight: 1.1,
                }}
              >
                The Engine Behind
                <br />
                <span
                  style={{
                    background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Our Platforms
                </span>
              </h2>
              <p
                className="max-w-xs text-sm leading-relaxed md:text-right"
                style={{ color: 'var(--muted-foreground)' }}
              >
                Curated, enterprise-grade frameworks selected for optimal security, execution speed,
                and global scalability.
              </p>
            </div>
          </div>

          {/* Categories Tabs Selector */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {displayedTechCats.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className="px-4 py-2 rounded-full font-mono-z text-[0.62rem] uppercase tracking-wider transition-all duration-300"
                  style={{
                    background: isActive
                      ? 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)'
                      : 'var(--card)',
                    color: isActive ? '#ffffff' : 'var(--muted-foreground)',
                    border: `1px solid ${isActive ? '#2776ea' : 'var(--border)'}`,
                    boxShadow: isActive ? '0 4px 14px rgba(39,118,234,0.25)' : 'none',
                  }}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Technologies Grid */}
          <motion.div layout className="flex flex-wrap justify-center gap-2.5 sm:gap-3.5">
            <AnimatePresence mode="popLayout">
              {filteredTechItems.map((tech) => {
                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    key={tech.name}
                    className="w-[108px] h-[48px] sm:w-[154px] sm:h-[58px] flex items-center justify-center rounded-lg sm:rounded-xl p-2 sm:p-2.5 flex-shrink-0 bg-white shadow-none border-0 dark:shadow-sm dark:border dark:border-white/20 overflow-hidden group transition-all duration-300"
                    whileHover={{
                      scale: 1.06,
                      boxShadow: resolvedTheme === 'dark' ? '0 8px 24px rgba(39,118,234,0.25)' : 'none',
                    }}
                  >
                    {tech.logo ? (
                      <img
                        src={tech.logo}
                        alt={tech.name}
                        title={tech.name}
                        className="max-w-[90%] max-h-[88%] object-contain scale-[1.38] transition-transform duration-300 group-hover:scale-[1.48]"
                        loading="lazy"
                      />
                    ) : (
                      <span
                        className="w-[90%] h-[88%] flex items-center justify-center [&>svg]:w-full [&>svg]:h-full scale-[1.25]"
                        style={{ color: tech.color }}
                        title={tech.name}
                      >
                        {getTechLogo(tech.name, tech.color)}
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* ═══ CLIENT TESTIMONIALS SECTION */}
      <TestimonialsSection />

      {/* ═══ CTA */}
      <section className="py-24 md:py-36 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'transparent',
            borderTop: '1px solid var(--border)',
            borderBottom: '1px solid var(--border)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.015] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative max-w-4xl mx-auto px-5 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <SectionLabel>{pageData?.content_json?.cta?.label || 'Ready to Start?'}</SectionLabel>
            <h2
              className="font-display font-bold leading-[1.05] mb-8"
              style={{ fontSize: 'clamp(2.5rem,6vw,4.5rem)', color: 'var(--foreground)' }}
            >
              {pageData?.content_json?.cta?.h2_lines ? (
                pageData.content_json.cta.h2_lines.map((line: string, i: number) => (
                  <span key={i} className="block">
                    {i === 1 ? (
                      <span
                        style={{
                          background: 'linear-gradient(135deg,#2776ea 0%,#00E8FF 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          backgroundClip: 'text',
                        }}
                      >
                        {line}
                      </span>
                    ) : (
                      line
                    )}
                  </span>
                ))
              ) : (
                <>
                  {"Let's Create Something"}
                  <br />
                  <span
                    style={{
                      background: 'linear-gradient(135deg,#2776ea 0%,#00E8FF 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  >
                    Great Together
                  </span>
                </>
              )}
            </h2>
            <p
              className="text-[1rem] md:text-[1.05rem] mb-12 max-w-lg mx-auto"
              style={{ color: 'var(--muted-foreground)', lineHeight: '1.75' }}
            >
              {pageData?.content_json?.cta?.desc ||
                "Share your vision with us. We'll shape it into a digital product that outperforms, outlasts, and outshines."}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              {(
                pageData?.content_json?.cta?.buttons || [
                  { label: 'Build Your Project Brief', url: '/brief' },
                  { label: 'Our Company Profile', url: '/profile' },
                ]
              ).map((btn: any, idx: number) => {
                const isPrimary = idx === 0;
                const targetUrl = btn.url || '/';
                const isExternal =
                  targetUrl.startsWith('http') || targetUrl.startsWith('mailto');
                const className = `inline-flex items-center gap-2.5 px-9 py-4 rounded-full font-display font-bold text-sm transition-all duration-300 ${
                  isPrimary ? 'hover:gap-3.5 hover:shadow-2xl' : 'hover:bg-muted'
                }`;
                const style = isPrimary
                  ? {
                      background:
                        'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
                      color: '#fff',
                      boxShadow: '0 14px 50px rgba(39,118,234,0.25)',
                    }
                  : { border: '1px solid var(--border)', color: 'var(--foreground)' };

                const btnContent = isPrimary ? (
                  <>
                    {btn.label} <ArrowRight size={16} />
                  </>
                ) : (
                  <>
                    <FileText size={15} /> {btn.label}
                  </>
                );

                if (isExternal) {
                  return (
                    <a
                      key={idx}
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={className}
                      style={style}
                    >
                      {btnContent}
                    </a>
                  );
                }

                return (
                  <Link key={idx} to={targetUrl} className={className} style={style}>
                    {btnContent}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ CONTACT */}
      <section id="contact" className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-16">
            <div>
              <SectionLabel>Get In Touch</SectionLabel>
              <h2
                className="font-display font-bold"
                style={{ fontSize: 'clamp(2rem,4vw,3rem)', color: 'var(--foreground)' }}
              >
                {"Let's Talk"}
              </h2>
            </div>
            <Link
              to="/brief"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-mono-z text-[0.62rem] uppercase tracking-wider border transition-all duration-300 hover:bg-muted"
              style={{ borderColor: 'rgba(39,118,234,0.3)', color: '#2776ea' }}
            >
              <FileText size={12} /> Use Project Brief Builder <ArrowRight size={11} />
            </Link>
          </div>
          <div className="grid md:grid-cols-2 gap-12">
            <div
              className="rounded-2xl p-8"
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <form onSubmit={onHomeSubmit} className="space-y-5 relative">
                {state === 'success' ? (
                  <div className="text-center py-12">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
                      style={{
                        background: 'rgba(39,118,234,0.1)',
                        border: '1px solid rgba(39,118,234,0.5)',
                        color: '#2776ea',
                      }}
                    >
                      <CheckCircle2 size={32} className="animate-pulse" />
                    </div>
                    <h3
                      className="font-display text-2xl font-bold mb-3"
                      style={{ color: 'var(--foreground)' }}
                    >
                      Thank You!
                    </h3>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      We've received your message. Our team will be in touch shortly.
                    </p>
                  </div>
                ) : (
                  <>
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      className="absolute -left-[9999px] w-px h-px overflow-hidden"
                      aria-hidden="true"
                      value={hf.website}
                      onChange={(e) => setHf({ ...hf, website: e.target.value })}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="hf-firstName"
                          className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-widest mb-2"
                          style={{ color: 'var(--muted-foreground)' }}
                        >
                          First Name
                        </label>
                        <input
                          id="hf-firstName"
                          name="firstName"
                          type="text"
                          required
                          aria-required="true"
                          value={hf.firstName}
                          onChange={(e) => setHf({ ...hf, firstName: e.target.value })}
                          className="w-full rounded-lg px-4 py-3 text-sm outline-none transition-all"
                          style={{
                            background: 'var(--input-bg)',
                            border: '1px solid var(--border)',
                            color: 'var(--foreground)',
                          }}
                          onFocus={(e) => {
                            e.target.style.borderColor = 'rgba(39,118,234,0.6)';
                            e.target.style.boxShadow = '0 0 0 3px rgba(39,118,234,0.08)';
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor = 'var(--border)';
                            e.target.style.boxShadow = 'none';
                          }}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="hf-lastName"
                          className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-widest mb-2"
                          style={{ color: 'var(--muted-foreground)' }}
                        >
                          Last Name
                        </label>
                        <input
                          id="hf-lastName"
                          name="lastName"
                          type="text"
                          required
                          aria-required="true"
                          value={hf.lastName}
                          onChange={(e) => setHf({ ...hf, lastName: e.target.value })}
                          className="w-full rounded-lg px-4 py-3 text-sm outline-none transition-all"
                          style={{
                            background: 'var(--input-bg)',
                            border: '1px solid var(--border)',
                            color: 'var(--foreground)',
                          }}
                          onFocus={(e) => {
                            e.target.style.borderColor = 'rgba(39,118,234,0.6)';
                            e.target.style.boxShadow = '0 0 0 3px rgba(39,118,234,0.08)';
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor = 'var(--border)';
                            e.target.style.boxShadow = 'none';
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="hf-email"
                        className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-widest mb-2"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Email
                      </label>
                      <input
                        id="hf-email"
                        name="email"
                        type="email"
                        required
                        aria-required="true"
                        value={hf.email}
                        onChange={(e) => setHf({ ...hf, email: e.target.value })}
                        className="w-full rounded-lg px-4 py-3 text-sm outline-none transition-all"
                        style={{
                          background: 'var(--input-bg)',
                          border: '1px solid var(--border)',
                          color: 'var(--foreground)',
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = 'rgba(39,118,234,0.6)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = 'var(--border)';
                        }}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="hf-phone"
                        className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-widest mb-2"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Phone
                      </label>
                      <input
                        id="hf-phone"
                        name="phone"
                        type="tel"
                        value={hf.phone}
                        onChange={(e) => setHf({ ...hf, phone: e.target.value })}
                        className="w-full rounded-lg px-4 py-3 text-sm outline-none transition-all"
                        style={{
                          background: 'var(--input-bg)',
                          border: '1px solid var(--border)',
                          color: 'var(--foreground)',
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = 'rgba(39,118,234,0.6)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = 'var(--border)';
                        }}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="hf-service"
                        className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-widest mb-2"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Service Needed
                      </label>
                      <select
                        id="hf-service"
                        name="service"
                        value={hf.service}
                        onChange={(e) => setHf({ ...hf, service: e.target.value })}
                        className="w-full rounded-lg px-4 py-3 text-sm outline-none"
                        style={{
                          background: 'var(--input-bg)',
                          border: '1px solid var(--border)',
                          color: 'var(--foreground)',
                        }}
                      >
                        <option value="">Select a service</option>
                        {SERVICES.map((s) => (
                          <option key={s.slug} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="hf-message"
                        className="block font-mono-z text-[0.68rem] font-bold uppercase tracking-widest mb-2"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Message
                      </label>
                      <textarea
                        id="hf-message"
                        name="message"
                        required
                        aria-required="true"
                        rows={4}
                        value={hf.message}
                        onChange={(e) => setHf({ ...hf, message: e.target.value })}
                        className="w-full rounded-lg px-4 py-3 text-sm outline-none resize-none transition-all"
                        style={{
                          background: 'var(--input-bg)',
                          border: '1px solid var(--border)',
                          color: 'var(--foreground)',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(39,118,234,0.6)';
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = 'var(--border)';
                        }}
                      />
                    </div>

                    {turnstileSiteKey && (
                      <Turnstile siteKey={turnstileSiteKey} onToken={setToken} />
                    )}

                    <button
                      type="submit"
                      disabled={state === 'submitting' || (turnstileSiteKey !== '' && !token)}
                      className="w-full py-4 rounded-xl font-display font-semibold text-sm flex items-center justify-center gap-2.5 transition-all hover:shadow-2xl"
                      style={{
                        background: 'linear-gradient(135deg,#2776ea 0%,#00317a 100%)',
                        color: '#fff',
                        boxShadow: '0 8px 32px rgba(39,118,234,0.25)',
                        cursor: state === 'submitting' ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {state === 'submitting' ? (
                        'Sending...'
                      ) : (
                        <>
                          Send Message <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </>
                )}
              </form>
            </div>

            <div className="space-y-9">
              {[
                {
                  h: 'Bangladesh HQ',
                  a: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur, Dhaka-1207, Bangladesh',
                  c: '#2776ea',
                },
                {
                  h: 'European Office',
                  a: 'Girulių g. 5, LT-12124, Vilnius, Lithuania',
                  c: '#2776ea',
                },
              ].map((o) => (
                <div key={o.h}>
                  <h3
                    className="font-display text-lg font-bold mb-2"
                    style={{ color: 'var(--foreground)' }}
                  >
                    {o.h}
                  </h3>
                  <div className="flex gap-3 text-sm" style={{ color: 'var(--muted-foreground)' }}>
                    <MapPin size={15} className="flex-shrink-0 mt-0.5" style={{ color: o.c }} />
                    {o.a}
                  </div>
                </div>
              ))}
              <div className="space-y-3.5">
                <a
                  href="tel:+8801701754390"
                  className="flex items-center gap-3 text-sm transition-colors hover:text-primary"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  <Phone size={15} style={{ color: '#2776ea' }} />
                  +880 1701-754390
                </a>
                <a
                  href="mailto:hello@zaynco.com"
                  className="flex items-center gap-3 text-sm transition-colors hover:text-primary"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  <Mail size={15} style={{ color: '#2776ea' }} />
                  hello@zaynco.com
                </a>
              </div>
              <div
                className="rounded-2xl overflow-hidden relative"
                style={{ border: '1px solid var(--border)', aspectRatio: '16/9' }}
              >
                <img
                  src="/img/home-contact.webp"
                  alt="Global offices"
                  width="640"
                  height="360"
                  loading="lazy"
                  className="w-full h-full object-cover"
                  style={{ opacity: 0.35 }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(145deg,rgba(39,118,234,0.15) 0%,var(--navbar-bg) 100%)',
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <Globe2 size={34} style={{ color: '#2776ea', margin: '0 auto 10px' }} />
                    <div
                      className="font-mono-z text-[0.65rem] uppercase tracking-[0.2em]"
                      style={{ color: 'var(--foreground)' }}
                    >
                      Asia · Europe · Worldwide
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
