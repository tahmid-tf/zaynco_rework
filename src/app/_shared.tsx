import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useInView, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router';
import logoWhite from '../assets/zaynco-llc-logo-white.png';
import logoDark from '../assets/zaynco-llc-logo.png';
import {
  Globe2,
  Smartphone,
  TrendingUp,
  Palette,
  Cpu,
  Layers,
  ArrowRight,
  Menu,
  X,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  Zap,
  ShoppingCart,
  Check,
  Facebook,
  Linkedin,
  Instagram,
  Twitter,
  Users,
  Sun,
  Moon,
  Laptop,
  MessageCircle,
  MessageSquare,
  Send,
  Server,
  ExternalLink,
  Building2,
  Bot,
  Briefcase,
  ShieldCheck,
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────

export type ServiceSlug =
  | 'web-development'
  | 'mobile-apps'
  | 'digital-marketing'
  | 'ux-design'
  | 'iot-solutions'
  | 'branding'
  | 'dpp'
  | 'offshore-staff-augmentation'
  | 'staff-augmentation';

export interface Service {
  slug: ServiceSlug;
  icon: React.ElementType;
  title: string;
  tagline: string;
  shortDesc: string;
  accent: string;
  heroImg: string;
  features: string[];
  technologies: string[];
  process: Array<{ title: string; desc: string }>;
  outcomes: string[];
  relatedSlugs: ServiceSlug[];
}

export interface Product {
  id: string;
  name: string;
  tagline: string;
  badge?: string;
  icon: React.ElementType;
  accent: string;
  priceFrom: string;
  pricePeriod?: string;
  description: string;
  features: string[];
  ideal: string[];
  deliveryTime: string;
  schemaJson?: { keywords?: string[] } | null;
}

// ── Keyframes ─────────────────────────────────────────────────────────────────

export const KEYFRAMES = `
  @keyframes globeSpin {
    from { transform: rotateY(0deg) rotateX(15deg); }
    to   { transform: rotateY(360deg) rotateX(15deg); }
  }
  @keyframes floatUp {
    0%, 100% { transform: translateY(0px); }
    50%       { transform: translateY(-18px); }
  }
  @keyframes pulseGlow {
    0%, 100% { box-shadow: 0 0 18px rgba(0,232,255,0.7); }
    50%       { box-shadow: 0 0 40px rgba(0,232,255,1), 0 0 80px rgba(0,232,255,0.4); }
  }
  @keyframes marquee {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
  }
  @keyframes scanLine {
    0%   { top: -2px; opacity: 0.8; }
    100% { top: 100%; opacity: 0; }
  }
  @keyframes orbitSpin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes orbitSpinRev {
    from { transform: rotate(0deg); }
    to   { transform: rotate(-360deg); }
  }
  .font-display { font-family: 'Bricolage Grotesque', sans-serif; }
  .font-mono-z  { font-family: 'JetBrains Mono', monospace; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #06080F; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.22); }
  html { scroll-behavior: smooth; }
  ::selection { background: rgba(39,118,234,0.3); color: #E8EEFF; }
  .skip-link {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
  }
  .skip-link:focus {
    position: fixed;
    top: 1rem;
    left: 1.25rem;
    width: auto;
    height: auto;
    padding: 0.75rem 1.5rem;
    margin: 0;
    overflow: visible;
    clip: auto;
    white-space: normal;
    background: #2776ea;
    color: #ffffff;
    border-radius: 0.5rem;
    font-weight: bold;
    z-index: 9999;
    font-family: 'DM Sans', sans-serif;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
  }
  @media (prefers-reduced-motion: reduce) {
    .ambient-glow-1,
    .ambient-glow-2,
    [style*='globeSpin'],
    [style*='floatUp'],
    [style*='orbitSpin'] {
      animation: none !important;
    }
    * {
      scroll-behavior: auto !important;
    }
  }
`;

// ── Services data ─────────────────────────────────────────────────────────────

export const SERVICES: Service[] = [
  {
    slug: 'web-development',
    icon: Globe2,
    title: 'Web Development',
    tagline: 'We build fast, secure web applications and custom CMS systems.',
    shortDesc:
      'Tailored Laravel web apps, custom headless WordPress setups, Shopify storefronts, and automated API integrations designed to support your operations.',
    accent: '#8B5CF6',
    heroImg: '/img/services/web-dev.webp',
    features: [
      'Custom Laravel web applications',
      'Headless WordPress & custom CMS',
      'Shopify & BigCommerce storefronts',
      'API integrations & custom endpoints',
      'Web accessibility & performance tuning',
      'Long-term SLA maintenance contracts',
    ],
    technologies: ['React', 'Laravel', 'WordPress', 'Shopify', 'Next.js'],
    process: [
      {
        title: 'Discovery',
        desc: 'We sit down to document your workflows, API requirements, and functional specifications.',
      },
      {
        title: 'Design',
        desc: 'We design wireframes and high-fidelity layout options based on your brand style guide.',
      },
      {
        title: 'Development',
        desc: 'We build in weekly sprints, pushing code to a staging environment so you can review progress.',
      },
      {
        title: 'Launch',
        desc: 'We run final QA checklists, security tests, and deploy to your production server.',
      },
    ],
    outcomes: [
      'Stable, documented codebase',
      'Optimized Core Web Vitals',
      '99.9% uptime SLA options',
    ],
    relatedSlugs: ['ux-design', 'digital-marketing', 'branding'],
  },
  {
    slug: 'mobile-apps',
    icon: Smartphone,
    title: 'Mobile Apps',
    tagline: 'Cross-platform and native iOS & Android applications.',
    shortDesc:
      'Product development using React Native and Flutter for fast cross-platform deployment, or native Swift and Kotlin for heavy device integrations.',
    accent: '#00E8FF',
    heroImg: '/img/services/mobile-dev.webp',
    features: [
      'React Native & Flutter development',
      'Native iOS (Swift & SwiftUI) apps',
      'Native Android (Kotlin & Java) apps',
      'App Store & Play Store deployment',
      'Push notifications & local sync',
      'Offline database support',
    ],
    technologies: [
      'React Native',
      'Flutter',
      'Swift',
      'Kotlin',
      'Firebase',
      'REST APIs',
      'GraphQL',
      'Expo',
    ],
    process: [
      {
        title: 'Research',
        desc: 'We map out user flows, device permission requirements, and offline capabilities.',
      },
      {
        title: 'Prototype',
        desc: 'We build interactive Figma prototypes to walk through the app experience before coding.',
      },
      {
        title: 'Engineering',
        desc: 'Clean mobile architectures using modern state management and automated test builds.',
      },
      {
        title: 'Store Launch',
        desc: 'We handle the complete Apple and Google store submission, review, and release process.',
      },
    ],
    outcomes: [
      'Clean, approved store listings',
      'Crash rates below 0.1%',
      'Flexible offline data handling',
    ],
    relatedSlugs: ['ux-design', 'web-development', 'digital-marketing'],
  },
  {
    slug: 'digital-marketing',
    icon: TrendingUp,
    title: 'Digital Marketing',
    tagline: 'Performance marketing and technical SEO that drives real pipeline.',
    shortDesc:
      'Google Ads campaign management, custom technical SEO auditing, email flow setups, and clear ROI tracking built directly on Google Analytics 4.',
    accent: '#10B981',
    heroImg: '/img/services/cloud-infra.webp',
    features: [
      'Technical SEO audits & core fixes',
      'Google & Meta ad campaign setup',
      'Organic content writing strategies',
      'Klaviyo & Mailchimp email flows',
      'Conversion tracking & audit setup',
      'Monthly reports showing lead sources',
    ],
    technologies: [
      'Google Ads',
      'Meta Ads',
      'Semrush',
      'Ahrefs',
      'HubSpot',
      'Mailchimp',
      'GA4',
      'Looker Studio',
    ],
    process: [
      {
        title: 'Audit',
        desc: 'We review your current traffic, tracking setups, ad performance, and SEO errors.',
      },
      {
        title: 'Strategy',
        desc: 'We select the highest-intent channels matching your customer acquisition cost goals.',
      },
      {
        title: 'Execute',
        desc: 'We draft copy, build target keyword clusters, and launch and optimize campaign structures.',
      },
      {
        title: 'Report',
        desc: 'You receive clean, monthly dashboard reviews linking budget directly to acquired leads.',
      },
    ],
    outcomes: [
      'Clear lead-attribution dashboards',
      'Fixed search console index issues',
      'Measurable increase in organic rank',
    ],
    relatedSlugs: ['branding', 'ux-design', 'web-development'],
  },
  {
    slug: 'ux-design',
    icon: Palette,
    title: 'UX Design',
    tagline: 'Figma prototypes and interactive layouts built for real users.',
    shortDesc:
      'User journeys, wireframes, high-fidelity UI layout designs in Figma, interactive design systems, and usability testing to validate concepts before development.',
    accent: '#F43F5E',
    heroImg: '/img/services/data-ai.webp',
    features: [
      'User research & persona workshops',
      'Interactive Figma wireframing',
      'High-fidelity UI screen layouts',
      'Custom interactive design systems',
      'Maze usability testing & feedback',
      'Developer handoff documentation',
    ],
    technologies: [
      'Figma',
      'FigJam',
      'Maze',
      'Hotjar',
      'Lottie',
      'Storybook',
      'Principle',
      'ProtoPie',
    ],
    process: [
      {
        title: 'Research',
        desc: 'We run interviews and competitive research to map screen priorities and user goals.',
      },
      {
        title: 'Concept',
        desc: 'We draw quick user flows and wireframes to finalize application architecture.',
      },
      {
        title: 'Design',
        desc: 'We design detailed mockups and components, building a reusable library in Figma.',
      },
      {
        title: 'Validate',
        desc: 'We run interactive prototype tests with users to spot friction points early.',
      },
    ],
    outcomes: [
      'Ready-to-build Figma source files',
      'Fully documented design system',
      'Validated user flows',
    ],
    relatedSlugs: ['web-development', 'mobile-apps', 'branding'],
  },
  {
    slug: 'iot-solutions',
    icon: Cpu,
    title: 'IoT Solutions',
    tagline: 'Custom hardware firmware, sensors, and telemetry dashboards.',
    shortDesc:
      'Connecting ESP32 and Raspberry Pi hardware to custom web dashboards using MQTT protocols for agriculture, aquaculture, and facility monitoring.',
    accent: '#F97316',
    heroImg: '/img/services/ui-ux.webp',
    features: [
      'ESP32 & Raspberry Pi firmware development',
      'Real-time web monitoring dashboards',
      'Industrial sensor calibration & setups',
      'MQTT telemetry data pipelines',
      'Building Management System (BMS) setups',
      'Offline-first hardware queuing',
    ],
    technologies: [
      'Arduino',
      'Raspberry Pi',
      'ESP32',
      'MQTT',
      'Node-RED',
      'InfluxDB',
      'Grafana',
      'AWS IoT',
    ],
    process: [
      {
        title: 'Site Survey',
        desc: 'We audit your physical environment to plan connectivity, power, and sensor mounts.',
      },
      {
        title: 'Prototype',
        desc: 'We build a breadboard prototype with real components to test data reads on-site.',
      },
      {
        title: 'Deploy',
        desc: 'We install calibrated hardware cabinets with industrial wiring and power back-ups.',
      },
      {
        title: 'Monitor',
        desc: 'We set up automated alerts, data retention limits, and secure firmware updates.',
      },
    ],
    outcomes: [
      'Real-time sensor graphs',
      'Automated SMS/Email warning alerts',
      'Calibrated hardware enclosures',
    ],
    relatedSlugs: ['web-development', 'ux-design', 'mobile-apps'],
  },
  {
    slug: 'branding',
    icon: Layers,
    title: 'Branding',
    tagline: 'Visual identity systems, brand guidelines, and assets.',
    shortDesc:
      'Custom logo design, comprehensive brand style books, packaging concepts, and collateral assets that align your visual presence across web and print.',
    accent: '#A855F7',
    heroImg: '/img/products/product-1.webp',
    features: [
      'Custom logo mark design',
      'Typography & color systems',
      'Brand voice guidelines & copywriting',
      'Corporate presentation templates',
      'Custom business cards & stationery',
      'Packaging & retail label concepts',
    ],
    technologies: [
      'Adobe Illustrator',
      'Photoshop',
      'InDesign',
      'Figma',
      'After Effects',
      'Premiere Pro',
    ],
    process: [
      {
        title: 'Discovery',
        desc: 'We gather visual references, brand goals, and target demographics to set the mood.',
      },
      {
        title: 'Concept',
        desc: 'We present three different visual directions showing how the logos live on real assets.',
      },
      {
        title: 'Refine',
        desc: "We edit and finalize the selected visual assets based on your team's feedback.",
      },
      {
        title: 'Deliver',
        desc: 'We package all print and digital file formats with an explanatory style book.',
      },
    ],
    outcomes: [
      'Vector logo files for print & web',
      'Typography & color usage manuals',
      'Custom asset design kit',
    ],
    relatedSlugs: ['ux-design', 'digital-marketing', 'web-development'],
  },
  {
    slug: 'dpp',
    icon: Zap,
    title: 'Digital Product Passport (DPP)',
    tagline: 'Software solutions for EU ESPR and GS1 QR compliance.',
    shortDesc:
      'Developing secure product lifecycle registries, GS1 Digital Link URL redirect engines, and multi-language passport portals for textiles, batteries, and electronics.',
    accent: '#0D9488',
    heroImg: '/img/products/product-2.webp',
    features: [
      'ESPR compliance auditing checks',
      'GS1 Digital Link URL resolvers',
      'Multi-language digital passports',
      'REST APIs for ERP & PIM systems',
      'Secure supply chain databases',
      'QR code, RFID, and NFC integrations',
    ],
    technologies: [
      'GS1 standards',
      'QR / NFC / RFID',
      'Node.js',
      'React',
      'PostgreSQL',
      'MQTT',
      'AWS',
      'API Gateways',
    ],
    process: [
      {
        title: 'Audit',
        desc: 'We check your product categories against the latest EU ESPR delegated act timelines.',
      },
      {
        title: 'Structure',
        desc: 'We set up compliance fields, recycling details, and materials composition records.',
      },
      {
        title: 'Integrate',
        desc: 'We set up secure APIs connecting your active inventory database to the DPP registry.',
      },
      {
        title: 'Deploy',
        desc: 'We generate GS1 Digital Link URLs ready for printing on tags, boxes, or labels.',
      },
    ],
    outcomes: [
      '100% compliant DPP registry pages',
      'GS1-compatible QR redirect system',
      'Automated product catalogs',
    ],
    relatedSlugs: ['web-development', 'iot-solutions', 'ux-design'],
  },
  {
    slug: 'offshore-staff-augmentation',
    icon: Users,
    title: 'Offshore Staff Augmentation',
    tagline: 'Scale your engineering team with elite offshore software developers.',
    shortDesc:
      'Embed senior React, Node.js, Python, Laravel, and Mobile engineers into your team to accelerate delivery while saving up to 60% on hiring overhead.',
    accent: '#EC4899',
    heroImg: '/img/products/product-3.webp',
    features: [
      'Vetted senior & lead developers',
      'Flexible models (Full-Time or Hourly)',
      'Daily communication in Slack/Jira',
      'Zaynco HR & payroll handling',
      'Direct code access & push rights',
      'Developer replacement guarantees',
    ],
    technologies: [
      'React & Node.js',
      'Python & Go',
      'iOS & Android',
      'AWS & Azure',
      'DevOps & CI/CD',
      'Manual & Auto QA',
    ],
    process: [
      {
        title: 'Matching',
        desc: 'We review your codebase, timeline, and goals to shortlist matching developer profiles.',
      },
      {
        title: 'Interview',
        desc: 'You interview our developers directly to test coding standards and culture fit.',
      },
      {
        title: 'Onboarding',
        desc: 'We add matched engineers into your Slack, Jira, and GitHub setup within 48 hours.',
      },
      {
        title: 'Augmentation',
        desc: 'Developers work under your management, while we handle HR support behind the scenes.',
      },
    ],
    outcomes: [
      'Engineers hired in under 10 days',
      '50% savings on domestic HR fees',
      'High developer retention rate',
    ],
    relatedSlugs: ['web-development', 'mobile-apps', 'ux-design'],
  },
];

// ── Products data ─────────────────────────────────────────────────────────────

export const PRODUCTS: Product[] = [
  {
    id: 'aiworkflow',
    name: 'AI Workflow Automation',
    tagline: 'Automate your repetitive work and live hassle-free',
    icon: Bot,
    accent: '#00E8FF',
    priceFrom: '$999',
    description:
      'Tell us your repetitive tasks and business processes, and we will build custom AI agents, automated webhooks, and integrations to make your daily operations hassle-free.',
    features: [
      'Repetitive task & process automation',
      'Custom AI agent & LLM workflow integration',
      'Multi-app webhooks (Zapier, Make, custom APIs)',
      'Automated document, lead & email processing',
      'Smart error handling & alert notifications',
      '30-day managed optimization & support',
    ],
    ideal: ['Businesses with repetitive workflows', 'Ops & Support teams', 'Scaling Startups'],
    deliveryTime: '2–4 weeks',
  },
  {
    id: 'launchkit',
    name: 'LaunchKit',
    tagline: 'Your complete digital launchpad',
    badge: 'Best for Startups',
    icon: Zap,
    accent: '#6B35FF',
    priceFrom: '$999',
    description:
      'Everything a new business needs to establish a compelling online presence — delivered fast, built to last.',
    features: [
      '5-page responsive website',
      'Custom logo & brand kit',
      '1 year managed hosting',
      '3-month SEO foundation',
      'Google Analytics & Search Console setup',
      '60-day post-launch support',
    ],
    ideal: ['Startups', 'New businesses', 'Freelancers'],
    deliveryTime: '4–6 weeks',
  },
  {
    id: 'growthsuite',
    name: 'GrowthSuite',
    tagline: 'Your always-on digital marketing engine',
    badge: 'Most Popular',
    icon: TrendingUp,
    accent: '#10B981',
    priceFrom: '$499',
    pricePeriod: '/mo',
    description:
      'A complete monthly digital marketing retainer — SEO, ads, social, and transparent reporting handled end-to-end.',
    features: [
      'SEO content strategy & execution',
      'Google Ads campaign management',
      'Social media management (3 platforms)',
      '4 email campaigns per month',
      'Monthly analytics & ROI report',
      'Dedicated account manager',
    ],
    ideal: ['Growing businesses', 'eCommerce brands', 'B2B companies'],
    deliveryTime: 'Live within 5 business days',
  },
  {
    id: 'appfirst',
    name: 'AppFirst',
    tagline: 'Go mobile, fast — without compromising quality',
    icon: Smartphone,
    accent: '#00E8FF',
    priceFrom: '$3,999',
    description:
      'A production-ready cross-platform mobile app on iOS and Android, from concept to App Store submission.',
    features: [
      'iOS & Android apps (React Native / Flutter)',
      'UX research & high-fidelity UI design',
      'Backend API & database development',
      'Push notification system',
      'App Store & Play Store launch',
      '3-month post-launch warranty',
    ],
    ideal: ['Product companies', 'Funded startups', 'SMEs going mobile'],
    deliveryTime: '10–16 weeks',
  },
  {
    id: 'brandforge',
    name: 'BrandForge',
    tagline: 'A complete brand identity, crafted to last decades',
    icon: Palette,
    accent: '#A855F7',
    priceFrom: '$599',
    description:
      'Strategic brand identity that positions your business with authority and visual clarity across every touchpoint.',
    features: [
      'Brand strategy & positioning workshop',
      'Primary + secondary logo suite',
      'Full color & typography system',
      'Brand style guide (50+ pages)',
      'Business card & letterhead templates',
      'Social media profile & cover templates',
    ],
    ideal: ['New businesses', 'Companies rebranding', 'Professional services'],
    deliveryTime: '3–5 weeks',
  },
  {
    id: 'smartconnect',
    name: 'SmartConnect',
    tagline: 'Automate the physical world with intelligent IoT',
    icon: Cpu,
    accent: '#F97316',
    priceFrom: '$2,499',
    description:
      'A turnkey IoT deployment for agricultural, industrial, or commercial environments — hardware to live dashboard.',
    features: [
      'Site survey & sensor placement mapping',
      'Hardware procurement & installation',
      'Real-time monitoring web dashboard',
      'Alert & notification system',
      '12-month hardware warranty',
      'Cloud data storage (1 year included)',
    ],
    ideal: ['Farms & fisheries', 'Factories & warehouses', 'Commercial buildings'],
    deliveryTime: '6–10 weeks',
  },
  {
    id: 'storeengine',
    name: 'StoreEngine',
    tagline: 'A revenue-first eCommerce platform, ready to sell',
    icon: ShoppingCart,
    accent: '#F43F5E',
    priceFrom: '$1,999',
    description:
      'A fully built eCommerce platform — product catalog, payment gateway, logistics integration, and conversion-optimized from day one.',
    features: [
      'Custom WooCommerce or Shopify store',
      'Up to 200 product listings setup',
      'Payment gateway integration (Stripe, SSLCommerz)',
      'Inventory & order management system',
      'Shipping & logistics integration',
      '3-month SEO + CRO foundation',
    ],
    ideal: ['Retailers', 'D2C brands', 'Wholesale businesses'],
    deliveryTime: '6–8 weeks',
  },
];

export function getSoothingColor(hex: string, isDark: boolean): string {
  if (!hex || !hex.startsWith('#')) return hex;

  let r = parseInt(hex.slice(1, 3), 16);
  let g = parseInt(hex.slice(3, 5), 16);
  let b = parseInt(hex.slice(5, 7), 16);

  if (isNaN(r) || isNaN(g) || isNaN(b)) return hex;

  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  let hDeg = Math.round(h * 360);
  let sPct = Math.round(s * 100);
  let lPct = Math.round(l * 100);

  if (isDark) {
    if (lPct < 55) lPct = 60;
    if (lPct > 80) lPct = 75;
    if (sPct < 40) sPct = 50;
  } else {
    if (hDeg >= 45 && hDeg <= 195) {
      lPct = 28;
    } else {
      lPct = 35;
    }
    if (sPct < 60) sPct = 75;
  }

  return `hsl(${hDeg}, ${sPct}%, ${lPct}%)`;
}

// ── Hook: animated counter ─────────────────────────────────────────────────────

export function useCounter(end: number, duration = 2200) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let startTime: number | null = null;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const p = Math.min((ts - startTime) / duration, 1);
      setCount(Math.floor((1 - Math.pow(1 - p, 4)) * end));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, end, duration]);

  return { count, ref };
}

// ── Component: TiltCard ───────────────────────────────────────────────────────

export function TiltCard({
  children,
  className,
  style,
  ...props
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  [key: string]: any;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
    const y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
    el.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateZ(12px)`;
    el.style.transition = 'transform 0.05s linear';
  }, []);

  const onLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) translateZ(0px)';
    el.style.transition = 'transform 0.6s cubic-bezier(0.22,1,0.36,1)';
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={style}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      {...props}
    >
      {children}
    </div>
  );
}

// ── Component: ThemeToggle ───────────────────────────────────────────────────

export function ThemeToggle({ style }: { style?: React.CSSProperties }) {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('zaynco-theme') as any) || 'system';
    }
    return 'system';
  });

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selectTheme = (t: 'light' | 'dark' | 'system') => {
    setTheme(t);
    localStorage.setItem('zaynco-theme', t);
    setOpen(false);

    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    if (t === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(isDark ? 'dark' : 'light');
    } else {
      root.classList.add(t);
    }
  };

  const getIcon = () => {
    if (theme === 'light') return <Sun size={14} />;
    if (theme === 'dark') return <Moon size={14} />;
    return <Laptop size={14} />;
  };

  return (
    <div ref={containerRef} className="relative flex items-center justify-center">
      <button
        onClick={() => setOpen(!open)}
        className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:bg-black/5 dark:hover:bg-muted transition-all"
        style={style}
        title={`Theme: ${theme}`}
      >
        {getIcon()}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 py-1.5 w-32 rounded-lg border border-border bg-card shadow-xl flex flex-col pointer-events-auto">
          {[
            { id: 'light', label: 'Light', icon: Sun },
            { id: 'dark', label: 'Dark', icon: Moon },
            { id: 'system', label: 'System', icon: Laptop },
          ].map((opt) => {
            const Icon = opt.icon;
            const isSelected = theme === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => selectTheme(opt.id as any)}
                className="w-full px-3 py-1.5 font-mono-z text-[0.62rem] uppercase tracking-wider flex items-center gap-2 hover:bg-black/5 dark:hover:bg-muted text-left transition-colors"
                style={{ color: isSelected ? 'var(--primary)' : 'var(--foreground)' }}
              >
                <Icon size={12} />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function XIcon({ size = 14, className = '', style = {} }: { size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const ABOUT_DROPDOWN_ITEMS = [
  {
    title: 'About Us',
    href: '/about',
    desc: 'Our story, mission & transnational hubs',
    icon: Building2,
    accent: '#2776ea',
  },
  {
    title: 'Case Studies',
    href: '/works',
    desc: 'Client success stories & engineering portfolio',
    icon: Briefcase,
    accent: '#00E8FF',
  },
  {
    title: 'Our Credentials',
    href: '/profile',
    desc: 'Interactive company profile & capabilities',
    icon: ShieldCheck,
    accent: '#A855F7',
  },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<'services' | 'about' | null>(null);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/' || location.pathname === '/home';
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>('dark');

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

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 8);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [isHome]);

  // Close mobile menu and desktop dropdowns on route change
  useEffect(() => {
    setOpen(false);
    setActiveDropdown(null);
  }, [location.pathname]);

  const handleMouseEnter = (type: 'services' | 'about') => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveDropdown(type);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (isHome && open) {
        setOpen(false);
        menuToggleRef.current?.focus();
      }
      if (activeDropdown) {
        if (isHome && navRef.current?.contains(document.activeElement)) {
          navRef.current.querySelector<HTMLAnchorElement>(`[data-home-menu-trigger="${activeDropdown}"]`)?.focus();
        }
        setActiveDropdown(null);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [activeDropdown, isHome, open]);

  const [dbNavLinks, setDbNavLinks] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/navigation')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDbNavLinks(
            data
              .filter((l: any) => (l.location || 'header') === 'header')
              .map((l) => ({
                label: l.label,
                href: l.url,
                isLink: true,
                isDropdown: l.label === 'Services' || l.label === 'About',
                dropdownType: l.label === 'Services' ? 'services' : l.label === 'About' ? 'about' : undefined,
              })),
          );
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const navLinks = [
    { label: 'Home', href: '/', isLink: true },
    { label: 'About', href: '/about', isLink: true, isDropdown: true, dropdownType: 'about' },
    { label: 'Services', href: '/services', isLink: true, isDropdown: true, dropdownType: 'services' },
    { label: 'Products', href: '/products', isLink: true },
    { label: 'Articles', href: '/articles', isLink: true },
    { label: 'Career', href: '/career', isLink: true },
    { label: 'Contact', href: '/contact', isLink: true },
  ];

  const activeLinks = dbNavLinks.length > 0 ? dbNavLinks : navLinks;
  const isDarkHeader = resolvedTheme === 'dark' || isHome;
  const logoSrc = isDarkHeader ? logoWhite : logoDark;
  const hasBackground = scrolled || (isHome && (open || activeDropdown !== null));

  return (
    <nav
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-150${isHome ? ' home-navigation' : ''}`}
      style={{
        background: hasBackground
          ? isHome
            ? 'var(--home-ink)'
            : 'var(--navbar-bg)'
          : isHome
            ? 'linear-gradient(180deg, rgba(6, 8, 15, 0.72) 0%, rgba(6, 8, 15, 0) 100%)'
            : 'transparent',
        backdropFilter: hasBackground && !isHome ? 'blur(22px)' : 'none',
        WebkitBackdropFilter: hasBackground && !isHome ? 'blur(22px)' : 'none',
        borderBottom: hasBackground
          ? `1px solid var(${isHome ? '--home-line-on-dark' : '--border'})`
          : '1px solid transparent',
        boxShadow: hasBackground && isHome ? '0 10px 30px rgba(3, 6, 14, 0.55)' : 'none',
      }}
      aria-label="Primary Navigation"
    >
      <div className="home-nav-inner max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" onMouseEnter={handleMouseLeave}>
          <img
            src={logoSrc}
            alt="Zaynco Solution Logo"
            className="h-7 w-auto object-contain"
            width="112"
            height="28"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="home-nav-links home-nav-desktop-links hidden md:flex items-center gap-7 h-full">
          {activeLinks.map((l) =>
            l.isDropdown ? (
              // eslint-disable-next-line jsx-a11y/no-static-element-interactions
              <div
                key={l.label}
                className="relative h-full flex items-center"
                onMouseEnter={() => handleMouseEnter(l.dropdownType as 'services' | 'about')}
                onMouseLeave={handleMouseLeave}
                onFocus={() => handleMouseEnter(l.dropdownType as 'services' | 'about')}
                onBlur={handleMouseLeave}
                onKeyDown={(e) => {
                  if (isHome) {
                    if (e.key === 'ArrowDown' && e.target === e.currentTarget.firstElementChild) {
                      e.preventDefault();
                      handleMouseEnter(l.dropdownType as 'services' | 'about');
                      requestAnimationFrame(() => {
                        navRef.current?.querySelector<HTMLAnchorElement>(`[data-home-menu="${l.dropdownType}"] a`)?.focus();
                      });
                    }
                    return;
                  }
                  if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveDropdown(l.dropdownType as 'services' | 'about');
                  }
                }}
              >
                <Link
                  to={l.href}
                  data-home-menu-trigger={isHome ? l.dropdownType : undefined}
                  className="font-mono-z text-[0.68rem] uppercase tracking-[0.15em] transition-colors duration-200 hover:text-primary flex items-center gap-1 py-2"
                  style={{
                    color: isDarkHeader
                      ? (l.dropdownType === 'about'
                          ? ['/about', '/works', '/profile'].includes(location.pathname)
                          : location.pathname.startsWith(l.href))
                        ? '#ffffff'
                        : 'rgba(255, 255, 255, 0.75)'
                      : (l.dropdownType === 'about'
                          ? ['/about', '/works', '/profile'].includes(location.pathname)
                          : location.pathname.startsWith(l.href))
                        ? 'var(--foreground)'
                        : 'var(--muted-foreground)',
                  }}
                  aria-expanded={activeDropdown === l.dropdownType}
                  aria-haspopup="true"
                >
                  {l.label}
                  <ChevronRight
                    size={12}
                    aria-hidden="true"
                    className={`transform transition-transform duration-200 ${
                      activeDropdown === l.dropdownType ? 'rotate-90' : ''
                    }`}
                  />
                </Link>

                {/* About Dropdown Popover */}
                {l.dropdownType === 'about' && (
                  <AnimatePresence>
                    {activeDropdown === 'about' && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="home-nav-about-menu absolute top-14 left-1/2 -translate-x-1/2 z-40 pointer-events-auto border rounded-2xl p-2.5 shadow-2xl mega-menu-glass w-72"
                        data-home-menu="about"
                        style={{ borderColor: 'var(--border)' }}
                        onMouseEnter={() => handleMouseEnter('about')}
                        onMouseLeave={handleMouseLeave}
                      >
                        <div className="flex flex-col gap-1">
                          {ABOUT_DROPDOWN_ITEMS.map((item) => (
                            <Link
                              key={item.href}
                              to={item.href}
                              className="group flex items-center gap-3 p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-all duration-200"
                              onClick={() => setActiveDropdown(null)}
                            >
                              <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:scale-110 flex-shrink-0"
                                style={{
                                  background: `${item.accent}15`,
                                  border: `1px solid ${item.accent}30`,
                                }}
                              >
                                <item.icon size={15} style={{ color: item.accent }} aria-hidden="true" />
                              </div>
                              <div>
                                <div className="font-display font-bold text-xs group-hover:text-primary transition-colors text-[var(--foreground)]">
                                  {item.title}
                                </div>
                                <div className="text-[0.68rem] text-[var(--muted-foreground)] leading-tight mt-0.5">
                                  {item.desc}
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            ) : l.isLink ? (
              <Link
                key={l.label}
                to={l.href}
                aria-current={isHome && l.href === '/' ? 'page' : undefined}
                className="font-mono-z text-[0.68rem] uppercase tracking-[0.15em] transition-colors duration-200 hover:text-primary"
                onMouseEnter={handleMouseLeave}
                style={{
                  color: isDarkHeader
                    ? (l.href === '/' ? location.pathname === '/' || location.pathname === '/home' : location.pathname.startsWith(l.href))
                      ? '#ffffff'
                      : 'rgba(255, 255, 255, 0.75)'
                    : (l.href === '/' ? location.pathname === '/' || location.pathname === '/home' : location.pathname.startsWith(l.href))
                      ? 'var(--foreground)'
                      : 'var(--muted-foreground)',
                }}
              >
                {l.label}
              </Link>
            ) : (
              <a
                key={l.label}
                href={l.href}
                target={l.href.endsWith('.pdf') ? '_blank' : undefined}
                rel={l.href.endsWith('.pdf') ? 'noopener noreferrer' : undefined}
                className="font-mono-z text-[0.68rem] uppercase tracking-[0.15em] transition-colors duration-200 hover:text-primary"
                onMouseEnter={handleMouseLeave}
                style={{
                  color: isDarkHeader ? 'rgba(255, 255, 255, 0.75)' : 'var(--muted-foreground)',
                }}
              >
                {l.label}
              </a>
            ),
          )}
        </div>

        <div className="home-nav-desktop-actions hidden md:flex items-center gap-5">
          <ThemeToggle style={{ color: isDarkHeader ? '#ffffff' : 'var(--foreground)' }} />
          <Link
            to="/brief"
            className="home-nav-cta inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-display text-sm font-semibold transition-all duration-300 hover:gap-2.5 hover:shadow-lg"
            onMouseEnter={handleMouseLeave}
            style={{
              background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
              color: '#fff',
              boxShadow: '0 0 24px rgba(39,118,234,0.3)',
            }}
          >
            Get Started <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>

        <div className="home-nav-mobile-actions flex md:hidden items-center gap-4">
          <ThemeToggle style={{ color: isDarkHeader ? '#ffffff' : 'var(--foreground)' }} />
          <button
            ref={menuToggleRef}
            className="md:hidden"
            style={{ color: isDarkHeader ? '#ffffff' : 'var(--foreground)' }}
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Desktop Services Mega Menu */}
      <AnimatePresence>
        {activeDropdown === 'services' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="home-nav-desktop-menu absolute top-16 left-0 right-0 w-full z-40 pointer-events-auto border-t animate-none"
            data-home-menu="services"
            style={{ borderColor: 'var(--border)' }}
            onMouseEnter={() => handleMouseEnter('services')}
            onMouseLeave={handleMouseLeave}
            onFocus={isHome ? () => handleMouseEnter('services') : undefined}
            onBlur={isHome ? handleMouseLeave : undefined}
          >
            <div className="mega-menu-glass mx-auto max-w-6xl rounded-2xl p-8 mt-2 grid grid-cols-12 gap-8">
              {/* Left Column - Core Services Grid (2 Columns) */}
              <div className="col-span-8 grid grid-cols-2 gap-x-8 gap-y-5">
                {SERVICES.map((s) => (
                  <Link
                    key={s.slug}
                    to={`/services/${s.slug}`}
                    className="group flex items-start gap-4 p-3 rounded-xl hover:bg-black/5 dark:hover:bg-muted transition-all duration-300"
                    onClick={() => setActiveDropdown(null)}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                      style={{ background: `${s.accent}12`, border: `1px solid ${s.accent}25` }}
                    >
                      <s.icon size={18} style={{ color: s.accent }} aria-hidden="true" />
                    </div>
                    <div>
                      <h4
                        className="font-display font-bold text-sm group-hover:text-primary transition-colors"
                        style={{ color: 'var(--foreground)' }}
                      >
                        {s.title}
                      </h4>
                      <p
                        className="text-[0.72rem] mt-1 leading-relaxed line-clamp-1"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        {s.tagline}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Right Column - Featured CTA Cards */}
              <div className="col-span-4 flex flex-col gap-3">
                {/* Domain & Server Solution Section */}
                <a
                  href="https://hosttonic.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl p-4 relative overflow-hidden flex flex-col justify-between group transition-all duration-300 hover:border-[#00E8FF]/40 cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, #0A192F 0%, #06080F 100%)',
                    border: '1px solid rgba(0, 232, 255, 0.2)',
                  }}
                  onClick={() => setActiveDropdown(null)}
                >
                  {/* Background glow light */}
                  <div
                    className="absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-30 blur-2xl group-hover:opacity-50 transition-opacity"
                    style={{ background: '#00E8FF' }}
                  />

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-z text-[0.55rem] uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#00E8FF]/15 text-[#00E8FF] border border-[#00E8FF]/30 flex items-center gap-1.5 font-bold">
                        <Server size={10} /> Domain & Server Solution
                      </span>
                      <ExternalLink
                        size={12}
                        className="text-[#00E8FF] opacity-70 group-hover:opacity-100 transition-opacity"
                      />
                    </div>
                    <h3 className="font-display text-sm font-bold mt-2.5 leading-snug text-white group-hover:text-[#00E8FF] transition-colors">
                      Enterprise Hosting & Cloud VPS
                    </h3>
                    <p className="text-[0.7rem] mt-1 leading-relaxed text-white/65">
                      Domain registration, high-performance cloud servers, and server management
                      powered by HostTonic.
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 font-display font-semibold text-xs text-[#00E8FF] group-hover:gap-2.5 transition-all">
                    <span>Visit HostTonic</span>
                    <ArrowRight size={12} aria-hidden="true" />
                  </div>
                </a>

                {/* Build Custom Brief Section */}
                <div
                  className="rounded-xl p-4 relative overflow-hidden flex flex-col justify-between flex-1"
                  style={{
                    background: 'linear-gradient(135deg, #00317a 0%, #06080F 100%)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  {/* Background gradient light */}
                  <div
                    className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-40 blur-2xl"
                    style={{ background: '#2776ea' }}
                  />

                  <div>
                    <span className="font-mono-z text-[0.55rem] uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/10 text-white border border-white/15">
                      Start Your Project
                    </span>
                    <h3 className="font-display text-sm font-bold mt-2.5 leading-snug text-white">
                      Have a vision in mind? Let's design it.
                    </h3>
                    <p className="text-[0.7rem] mt-1 leading-relaxed text-white/65">
                      Build a dynamic project brief online. Share your tech, timeline, and
                      parameters.
                    </p>
                  </div>

                  <Link
                    to="/brief"
                    className="mt-3 flex items-center justify-center gap-2 py-2 rounded-full font-display font-semibold text-xs transition-all duration-300 hover:gap-3"
                    style={{
                      background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
                      color: '#fff',
                      boxShadow: '0 4px 18px rgba(39,118,234,0.3)',
                    }}
                    onClick={() => setActiveDropdown(null)}
                  >
                    Build Custom Brief <ArrowRight size={12} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      {open && (
        <div
          className="home-nav-mobile-menu md:hidden px-6 pb-6 pt-1 max-h-[85vh] overflow-y-auto"
          style={{ background: 'var(--navbar-bg)', borderBottom: '1px solid var(--border)' }}
        >
          {activeLinks.map((l) =>
            l.isDropdown ? (
              <div key={l.label} className="border-b" style={{ borderColor: 'var(--border)' }}>
                <button
                  className="w-full flex items-center justify-between py-3.5 font-mono-z text-xs uppercase tracking-widest text-left"
                  style={{ color: 'var(--muted-foreground)' }}
                  onClick={() => {
                    if (l.dropdownType === 'about') setMobileAboutOpen(!mobileAboutOpen);
                    else setMobileServicesOpen(!mobileServicesOpen);
                  }}
                  aria-expanded={l.dropdownType === 'about' ? mobileAboutOpen : mobileServicesOpen}
                >
                  <span>{l.label}</span>
                  <ChevronRight
                    size={14}
                    aria-hidden="true"
                    className={`transform transition-transform duration-300 ${
                      (l.dropdownType === 'about' ? mobileAboutOpen : mobileServicesOpen)
                        ? 'rotate-90'
                        : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {l.dropdownType === 'about' && mobileAboutOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden pl-4 pb-3 flex flex-col gap-2.5"
                    >
                      {ABOUT_DROPDOWN_ITEMS.map((item) => (
                        <Link
                          key={item.href}
                          to={item.href}
                          className="block font-mono-z text-[0.65rem] uppercase tracking-wider py-1 hover:text-white"
                          style={{ color: 'var(--muted-foreground)' }}
                          onClick={() => setOpen(false)}
                        >
                          · {item.title}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                  {l.dropdownType === 'services' && mobileServicesOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden pl-4 pb-3 flex flex-col gap-2.5"
                    >
                      {SERVICES.map((s) => (
                        <Link
                          key={s.slug}
                          to={`/services/${s.slug}`}
                          className="block font-mono-z text-[0.65rem] uppercase tracking-wider py-1 hover:text-white"
                          style={{ color: 'var(--muted-foreground)' }}
                          onClick={() => setOpen(false)}
                        >
                          · {s.title}
                        </Link>
                      ))}
                      <a
                        href="https://hosttonic.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between font-mono-z text-[0.65rem] uppercase tracking-wider py-1 text-[#00E8FF] font-bold hover:underline"
                        onClick={() => setOpen(false)}
                      >
                        <span>· Domain & Server Solution</span>
                        <ExternalLink size={10} />
                      </a>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : l.isLink ? (
              <Link
                key={l.label}
                to={l.href}
                className="block py-3.5 font-mono-z text-xs uppercase tracking-widest border-b"
                style={{ color: 'var(--muted-foreground)', borderColor: 'var(--border)' }}
              >
                {l.label}
              </Link>
            ) : (
              <a
                key={l.label}
                href={l.href}
                target={l.href.endsWith('.pdf') ? '_blank' : undefined}
                rel={l.href.endsWith('.pdf') ? 'noopener noreferrer' : undefined}
                className="block py-3.5 font-mono-z text-xs uppercase tracking-widest border-b"
                style={{ color: 'var(--muted-foreground)', borderColor: 'var(--border)' }}
              >
                {l.label}
              </a>
            ),
          )}
          <Link
            to="/brief"
            className="home-nav-mobile-cta mt-5 flex items-center justify-center gap-2 py-3 rounded-full font-display font-semibold text-sm"
            style={{ background: 'linear-gradient(135deg,#2776ea,#00317a)', color: '#fff' }}
            onClick={() => setOpen(false)}
          >
            Get Started <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </nav>
  );
}

// ── Component: Footer ─────────────────────────────────────────────────────────

export function Footer() {
  const { pathname } = useLocation();
  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>('dark');
  const [footerNav, setFooterNav] = useState<any[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch('/api/navigation')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          // Only footer-placed links, grouped later by footer_section
          setFooterNav(
            data
              .filter((l: any) => (l.location || 'header') === 'footer')
              .sort((a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0)),
          );
        }
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data === 'object') setSettings(data as Record<string, string>);
      })
      .catch((err) => console.error(err));
  }, []);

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

  const logoSrc = resolvedTheme === 'dark' || pathname === '/' || pathname === '/home' ? logoWhite : logoDark;

  const fallbackCompany = [
    { label: 'About Us', href: '/about' },
    { label: 'Our Works', href: '/works' },
    { label: 'Services', href: '/services' },
    { label: 'Products', href: '/products' },
    { label: 'Articles', href: '/articles' },
    { label: 'Career', href: '/career' },
    { label: 'Our Credentials', href: '/profile' },
    { label: 'Contact Us', href: '/contact' },
  ];

  // Footer links grouped by column (empty → falls back to hardcoded defaults)
  const servicesLinks = footerNav
    .filter((l) => l.footer_section === 'services')
    .map((l) => ({ label: l.label, href: l.url }));
  const companyLinks = footerNav
    .filter((l) => l.footer_section === 'company')
    .map((l) => ({ label: l.label, href: l.url }));

  const company = companyLinks.length > 0 ? companyLinks : fallbackCompany;
  const useDbServices = servicesLinks.length > 0;

  // Offices / contact / social — settings override hardcoded defaults
  const offices = [
    settings.officeLabel1 || settings.officeAddress1
      ? { label: settings.officeLabel1 || '', address: settings.officeAddress1 || '' }
      : {
          label: 'Dhaka, Bangladesh',
          address: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur, Dhaka-1207, Bangladesh',
        },
    settings.officeLabel2 || settings.officeAddress2
      ? { label: settings.officeLabel2 || '', address: settings.officeAddress2 || '' }
      : { label: 'Vilnius, Lithuania', address: 'Zaynco LLC, Vilnius, Girulių g. 5, LT-12124' },
  ];
  const phone = settings.contactPhone || '+8801701754390';
  const email = settings.contactEmail || 'hello@zaynco.com';
  const tagline =
    settings.brandTagline ||
    settings.siteDescription ||
    'Intelligent Technology for a Smarter World';

  const socials = [
    settings.socialFacebook
      ? { Icon: Facebook, href: settings.socialFacebook, label: 'Visit our Facebook page' }
      : null,
    settings.socialLinkedin
      ? { Icon: Linkedin, href: settings.socialLinkedin, label: 'Visit our LinkedIn page' }
      : null,
    settings.socialInstagram
      ? { Icon: Instagram, href: settings.socialInstagram, label: 'Visit our Instagram page' }
      : null,
    settings.socialTwitter
      ? { Icon: Twitter, href: settings.socialTwitter, label: 'Visit our Twitter/X feed' }
      : null,
  ].filter(Boolean) as { Icon: any; href: string; label: string }[];
  const useDbSocials = socials.length > 0;
  const currentYear = new Date().getFullYear().toString();
  const defaultCredit = `© ${currentYear} Zaynco Solution. All rights reserved.`;
  const rawCredit = settings.footerCreditText || defaultCredit;
  const formattedCredit = rawCredit.replace(/\{year\}/gi, currentYear);

  return (
    <footer
      className="py-20 relative overflow-hidden"
      style={{ borderTop: '1px solid var(--border)', background: 'var(--footer-bg)' }}
    >
      {/* Background glow */}
      <div
        className="absolute bottom-0 right-0 w-[400px] h-[400px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(39,118,234,0.02) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />

      <div className="max-w-7xl mx-auto px-5 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 mb-16">
          {/* Left Column (Logo, Get In Touch, Offices) */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <Link to="/" className="inline-block mb-3">
                <img src={logoSrc} alt="Zaynco LLC Logo" className="h-8 w-auto object-contain" />
              </Link>
              <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                {tagline}
              </p>
            </div>

            <div className="space-y-4">
              <h3
                className="font-display font-semibold text-xs text-white tracking-wider uppercase"
                style={{ color: '#2776ea' }}
              >
                Get In Touch
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[0.78rem] leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
                <div itemScope itemType="http://schema.org/PostalAddress" itemProp="address">
                  <span className="block font-bold text-[var(--foreground)] mb-1">
                    {offices[0].label}
                  </span>
                  <span className="block mb-1 text-[0.72rem]" itemProp="streetAddress">
                    {offices[0].address}
                  </span>
                  <a
                    href={`tel:${phone.replace(/[^0-9+]/g, '')}`}
                    className="block hover:text-primary transition-colors mt-1"
                    itemProp="telephone"
                  >
                    {phone}
                  </a>
                </div>
                <div itemScope itemType="http://schema.org/PostalAddress" itemProp="address">
                  <span className="block font-bold text-[var(--foreground)] mb-1">
                    {offices[1].label}
                  </span>
                  <span className="block mb-1 text-[0.72rem]" itemProp="streetAddress">
                    {offices[1].address}
                  </span>
                  <a
                    href={`mailto:${email}`}
                    className="block hover:text-primary transition-colors mt-1"
                    itemProp="email"
                  >
                    {email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Middle Column (Services) */}
          <div>
            <h3
              className="font-display font-semibold text-xs text-white mb-6 uppercase tracking-wider"
              style={{ color: '#2776ea' }}
            >
              Services
            </h3>
            <ul className="space-y-3 text-[0.78rem]">
              {useDbServices
                ? servicesLinks.map((l) => (
                    <li key={l.label + l.href}>
                      <Link
                        to={l.href}
                        className="transition-colors duration-200 hover:text-primary"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))
                : SERVICES.map((s) => (
                    <li key={s.slug}>
                      <Link
                        to={`/services/${s.slug}`}
                        className="transition-colors duration-200 hover:text-primary"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        {s.title}
                      </Link>
                    </li>
                  ))}
            </ul>
          </div>

          {/* Right Column (Company & Accreditations) */}
          <div className="flex flex-col justify-between">
            <div>
              <h3
                className="font-display font-semibold text-xs text-white mb-6 uppercase tracking-wider"
                style={{ color: '#2776ea' }}
              >
                Company
              </h3>
              <ul className="space-y-3 text-[0.78rem]">
                {company.map((l) => (
                  <li key={l.label + l.href}>
                    <Link
                      to={l.href}
                      className="transition-colors duration-200 hover:text-primary"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* BASIS & DUNS Registered Certificate Image */}
            <img
              src="/img/BASIS-Member-DUNS-Registered-Zaynco-llc.png"
              alt="BASIS Member & Dun & Bradstreet D-U-N-S Registered Seal - Zaynco LLC"
              width="240"
              height="80"
              loading="lazy"
              className="zs-certificates"
            />
          </div>
        </div>

        {/* Bottom copyright & socials */}
        <div
          className="flex flex-col md:flex-row items-center justify-between gap-6 pt-8"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <div
            className="font-mono-z text-[0.65rem] tracking-wide [&_a]:underline [&_a]:hover:text-primary"
            style={{ color: 'var(--muted-foreground)' }}
            dangerouslySetInnerHTML={{ __html: formattedCredit }}
          />

          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6">
            <div
              className="flex items-center gap-2.5 font-mono-z text-[0.65rem]"
              style={{ color: 'var(--muted-foreground)' }}
            >
              <Link to="/privacy" className="transition-colors hover:text-primary">
                Privacy Policy
              </Link>
              <span className="opacity-40">·</span>
              <Link to="/terms" className="transition-colors hover:text-primary">
                Terms of Service
              </Link>
            </div>

            <div className="hidden md:block w-px h-3" style={{ background: 'var(--border)' }} />

            <div
              className="flex items-center gap-4 text-xs"
              style={{ color: 'var(--muted-foreground)' }}
            >
              <span className="font-mono-z text-[0.65rem] uppercase tracking-wider">
                Follow us on:
              </span>
              <div className="flex gap-3">
                {(useDbSocials
                  ? socials
                  : [
                      {
                        Icon: Facebook,
                        href: 'https://facebook.com/zaynco',
                        label: 'Visit our Facebook page',
                      },
                      {
                        Icon: Linkedin,
                        href: 'https://linkedin.com/company/zaynco',
                        label: 'Visit our LinkedIn page',
                      },
                      {
                        Icon: Instagram,
                        href: 'https://instagram.com/zaynco',
                        label: 'Visit our Instagram page',
                      },
                      {
                        Icon: XIcon,
                        href: 'https://x.com/zaynco',
                        label: 'Visit our X feed',
                      },
                    ]
                ).map((s, i) => {
                  const Icon = s.Icon;
                  return (
                    <a
                      key={i}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 hover:bg-primary hover:text-white border"
                      style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
                      aria-label={s.label}
                    >
                      <Icon size={13} aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ── Component: FeatureCheck ───────────────────────────────────────────────────

export function FeatureCheck({ text, accent = '#2776ea' }: { text: string; accent?: string }) {
  return (
    <div className="flex items-start gap-3">
      <div
        className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ background: `${accent}15`, border: `1px solid ${accent}40` }}
      >
        <Check size={11} style={{ color: accent }} />
      </div>
      <span className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
        {text}
      </span>
    </div>
  );
}

// ── Component: SectionLabel ───────────────────────────────────────────────────

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-mono-z text-[0.68rem] font-bold uppercase tracking-[0.26em] mb-4 text-[#1b5fc1] dark:text-[#5294ff]">
      {children}
    </div>
  );
}

// ── Component: PageHero ───────────────────────────────────────────────────────

export function PageHero({
  label,
  title,
  subtitle,
  accent = '#2776ea',
}: {
  label: string;
  title: React.ReactNode;
  subtitle: string;
  accent?: string;
}) {
  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] pointer-events-none"
        style={{ background: 'transparent', filter: 'blur(40px)' }}
      />

      <div className="relative max-w-7xl mx-auto px-5 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <SectionLabel>{label}</SectionLabel>
          <h1
            className="font-display font-bold mb-6"
            style={{
              fontSize: 'clamp(2.4rem, 5vw, 4rem)',
              color: 'var(--foreground)',
              lineHeight: 1.08,
            }}
          >
            {title}
          </h1>
          <p
            className="text-[1rem] leading-relaxed max-w-2xl"
            style={{ color: 'var(--muted-foreground)', lineHeight: '1.78' }}
          >
            {subtitle && subtitle.startsWith('<') ? (
              <span dangerouslySetInnerHTML={{ __html: subtitle }} />
            ) : (
              subtitle
            )}
          </p>
        </motion.div>
      </div>
    </section>
  );
}

// ── Component: ChatWidget ─────────────────────────────────────────────────────

export function ChatWidget({ settings }: { settings: Record<string, string> }) {
  const [isOpen, setIsOpen] = useState(false);

  // Construct links with fallbacks
  const whatsappNumber = settings.whatsappNumber || '+8801701754390';
  const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}${
    settings.whatsappPrefillMessage
      ? `?text=${encodeURIComponent(settings.whatsappPrefillMessage)}`
      : ''
  }`;

  const messengerUrl = settings.messengerUrl || 'https://m.me/zaynco';
  const isLeft = (settings.chatPosition || 'bottom-right') === 'bottom-left';

  return (
    <div
      className={`hidden md:flex fixed z-40 flex-col items-center gap-2.5 transition-all duration-300 ${
        isLeft ? 'left-6' : 'right-6'
      } bottom-6`}
    >
      {/* Sub-buttons showing when isOpen is true */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-2.5"
          >
            {/* Green WhatsApp Action Button */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              onClick={() => setIsOpen(false)}
              className="group relative w-[36px] h-[36px] md:w-[40px] md:h-[40px] rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-300 hover:scale-110"
              style={{
                background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
                boxShadow: '0 6px 18px rgba(37, 211, 102, 0.35)',
              }}
            >
              <MessageCircle className="w-[18px] h-[18px] md:w-[20px] md:h-[20px] text-white" aria-hidden="true" />
              {/* Tooltip Label */}
              <span
                className={`absolute ${
                  isLeft ? 'left-14' : 'right-14'
                } top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg text-[0.7rem] font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-lg`}
                style={{
                  background: '#0D1117',
                  color: '#fff',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                }}
              >
                WhatsApp Chat
              </span>
            </a>

            {/* Blue Messenger / Direct Message Action Button */}
            <a
              href={messengerUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on Messenger"
              onClick={() => setIsOpen(false)}
              className="group relative w-[36px] h-[36px] md:w-[40px] md:h-[40px] rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-300 hover:scale-110"
              style={{
                background: 'linear-gradient(135deg, #0084FF 0%, #0056B3 100%)',
                boxShadow: '0 6px 18px rgba(0, 132, 255, 0.35)',
              }}
            >
              <Send className="w-[16px] h-[16px] md:w-[18px] md:h-[18px] text-white" aria-hidden="true" />
              {/* Tooltip Label */}
              <span
                className={`absolute ${
                  isLeft ? 'left-14' : 'right-14'
                } top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg text-[0.7rem] font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-lg`}
                style={{
                  background: '#0D1117',
                  color: '#fff',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                }}
              >
                Direct Message
              </span>
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close chat options' : 'Open chat options'}
        aria-expanded={isOpen}
        className="home-chat-trigger w-[38px] h-[38px] md:w-[45px] md:h-[45px] rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 focus:outline-none"
        style={{
          background: 'linear-gradient(135deg, #1b65e0 0%, #0d46a8 100%)',
          boxShadow: '0 6px 20px rgba(27, 101, 224, 0.45)',
          border: '1px solid rgba(147, 197, 253, 0.4)',
        }}
      >
        <motion.div
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ duration: 0.22, ease: 'easeInOut' }}
        >
          {isOpen ? (
            <X className="w-[20px] h-[20px] md:w-[22px] md:h-[22px]" />
          ) : (
            <MessageCircle className="w-[20px] h-[20px] md:w-[22px] md:h-[22px]" strokeWidth={2.2} />
          )}
        </motion.div>
      </button>
    </div>
  );
}

// ── Component: SEO ────────────────────────────────────────────────────────────

export { SEO } from './components/seo/SEO';
