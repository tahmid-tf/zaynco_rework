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
  Send,
  Server,
  ExternalLink,
  Building2,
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
  | 'staff-augmentation';

export interface Service {
  slug: ServiceSlug;
  icon: React.ElementType;
  title: string;
  tagline: string;
  shortDesc: string;
  accent: string;
  category: string;
  whatIsIt: string;
  whoNeedsIt: string;
  whyChooseUs: string;
  expectedOutcome: string;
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
    category: 'Development',
    tagline: 'High-performance web applications & custom software architecture.',
    shortDesc:
      'Custom web applications, SaaS platforms, and headless CMS architectures built for speed, security, and effortless scalability.',
    whatIsIt: 'Custom web application & SaaS software engineering built with modern frameworks (React, Next.js, Laravel, Node.js).',
    whoNeedsIt: 'B2B enterprises, growing SaaS platforms, & brands replacing slow legacy websites with high-converting web applications.',
    whyChooseUs: 'Vilnius & Dhaka engineering hubs, 99.99% uptime guarantees, sub-100ms Core Web Vitals performance, and zero technical debt.',
    expectedOutcome: '3x faster page load speed, 40%+ higher conversion rates, and a future-proof scalable codebase.',
    accent: '#8B5CF6',
    heroImg: '/img/services/web-dev.webp',
    features: [
      'Custom Laravel & Next.js web applications',
      'Headless CMS & automated API endpoints',
      'High-conversion e-commerce storefronts',
      'Web accessibility & performance tuning',
      'Enterprise security & SLA support',
    ],
    technologies: ['React', 'Next.js', 'TypeScript', 'Laravel', 'Node.js', 'TailwindCSS'],
    process: [
      {
        title: 'Discovery',
        desc: 'We map out your business workflows, user journeys, and technical API requirements.',
      },
      {
        title: 'Architecture',
        desc: 'We design modular database schemas and high-fidelity interactive wireframes.',
      },
      {
        title: 'Development',
        desc: 'We build in transparent weekly sprints with staging environment previews.',
      },
      {
        title: 'Launch & Scale',
        desc: 'Rigorous security testing, automated deployment, and continuous performance tuning.',
      },
    ],
    outcomes: [
      'Sub-100ms Core Web Vitals score',
      'Zero technical debt codebase',
      '99.99% uptime SLA options',
    ],
    relatedSlugs: ['ux-design', 'digital-marketing', 'branding'],
  },
  {
    slug: 'mobile-apps',
    icon: Smartphone,
    title: 'Mobile Apps',
    category: 'Development',
    tagline: 'High-engagement iOS & Android applications engineered for growth.',
    shortDesc:
      'Native and cross-platform mobile apps engineered with React Native, Flutter, Swift, and Kotlin for smooth offline-first user experiences.',
    whatIsIt: 'Cross-platform (React Native/Flutter) and native (Swift/Kotlin) mobile applications with hardware integration & real-time sync.',
    whoNeedsIt: 'Consumer brands, logistics operations, & tech platforms requiring high-retention mobile experiences.',
    whyChooseUs: '100% App Store & Play Store approval rate, offline-first data sync architecture, and unified cross-platform efficiency.',
    expectedOutcome: 'App store crash rates below 0.1%, 4.8+ star rating potential, and rapid multi-platform release cycles.',
    accent: '#00E8FF',
    heroImg: '/img/services/mobile-dev.webp',
    features: [
      'React Native & Flutter cross-platform apps',
      'Native iOS (SwiftUI) & Android (Kotlin)',
      'Offline-first data sync & push notifications',
      'Hardware API integrations (GPS, Bluetooth, Camera)',
      'Turnkey App Store & Play Store deployment',
    ],
    technologies: ['React Native', 'Flutter', 'Swift', 'Kotlin', 'Firebase', 'GraphQL'],
    process: [
      {
        title: 'User Flows',
        desc: 'We map intuitive mobile touchpoints, offline scenarios, and device permissions.',
      },
      {
        title: 'Interactive Design',
        desc: 'Figma mobile prototypes to test tactile interactions before engineering starts.',
      },
      {
        title: 'Engineering',
        desc: 'Clean mobile architecture with automated CI/CD build testing pipelines.',
      },
      {
        title: 'Store Publishing',
        desc: 'Complete Apple App Store & Google Play Store submission and compliance handling.',
      },
    ],
    outcomes: [
      'Guaranteed store approval',
      'Crash-free rate > 99.9%',
      'Seamless offline capability',
    ],
    relatedSlugs: ['ux-design', 'web-development', 'digital-marketing'],
  },
  {
    slug: 'digital-marketing',
    icon: TrendingUp,
    title: 'Digital Marketing',
    category: 'Growth',
    tagline: 'Data-driven performance marketing and SEO that generates real revenue.',
    shortDesc:
      'High-intent Google Ads management, technical B2B SEO auditing, content strategy, and GA4 revenue attribution dashboards.',
    whatIsIt: 'End-to-end growth marketing incorporating technical SEO, multi-channel ad management (Google/Meta), and conversion rate optimization (CRO).',
    whoNeedsIt: 'B2B firms, e-commerce brands, & service businesses needing predictable customer acquisition and higher organic rank.',
    whyChooseUs: 'Transparent GA4 ROI dashboards, dedicated growth strategists, zero vanity metrics, and verified search ranking algorithms.',
    expectedOutcome: 'Lower Customer Acquisition Cost (CAC), +150% organic search growth, and predictable sales pipeline.',
    accent: '#10B981',
    heroImg: '/img/services/cloud-infra.webp',
    features: [
      'Technical SEO audits & core fixes',
      'High-intent Google & Meta ad campaign setup',
      'B2B content marketing & keyword clusters',
      'Conversion tracking & funnel optimization',
      'Live GA4 & Looker Studio ROI dashboards',
    ],
    technologies: ['Google Ads', 'Meta Ads', 'Semrush', 'Ahrefs', 'HubSpot', 'GA4'],
    process: [
      {
        title: 'Growth Audit',
        desc: 'We analyze your current search positions, conversion bottlenecks, and ad spent efficiency.',
      },
      {
        title: 'Targeting',
        desc: 'We identify high-intent buyer keywords and build tight campaign audience structures.',
      },
      {
        title: 'Execution',
        desc: 'Launch ad sets, optimize landing page messaging, and eliminate wasteful ad spend.',
      },
      {
        title: 'Scaling',
        desc: 'Bi-weekly campaign optimization and transparent live revenue reporting.',
      },
    ],
    outcomes: [
      'Predictable ROI lead pipeline',
      'Top 3 Google keyword rankings',
      'Lower Customer Acquisition Cost',
    ],
    relatedSlugs: ['branding', 'ux-design', 'web-development'],
  },
  {
    slug: 'ux-design',
    icon: Palette,
    title: 'UX Design',
    category: 'Design',
    tagline: 'Human-centered UI/UX design systems engineered for conversion.',
    shortDesc:
      'User journey mapping, wireframing, high-fidelity Figma design systems, and interactive prototype testing that turns visitors into active users.',
    whatIsIt: 'Comprehensive UI/UX design service — from initial user research and wireframes to interactive Figma design systems.',
    whoNeedsIt: 'Product teams launching new web/mobile apps or redesigning complex enterprise interfaces with poor conversion rates.',
    whyChooseUs: 'Validated usability testing methods, developer-ready Figma specifications, and conversion-first visual aesthetics.',
    expectedOutcome: '60% faster developer implementation time, 35% reduction in user drop-off, and glowing user adoption.',
    accent: '#F43F5E',
    heroImg: '/img/services/data-ai.webp',
    features: [
      'User research & journey mapping workshops',
      'High-fidelity interactive Figma wireframes',
      'Scalable design systems & component kits',
      'Usability testing & feedback iteration',
      'Pixel-perfect developer handoff specs',
    ],
    technologies: ['Figma', 'FigJam', 'Maze', 'Hotjar', 'Lottie', 'Storybook'],
    process: [
      {
        title: 'Research',
        desc: 'We interview users and inspect competitive platforms to spot friction points.',
      },
      {
        title: 'Wireframing',
        desc: 'Low-fidelity layout blueprints to validate structure before visual design.',
      },
      {
        title: 'UI Polish',
        desc: 'Designing rich visual interfaces and a cohesive design token system.',
      },
      {
        title: 'Validation',
        desc: 'Interactive user testing to confirm seamless usability before handoff.',
      },
    ],
    outcomes: [
      'Developer-ready Figma files',
      '35% lower user drop-off rate',
      'Unified component design library',
    ],
    relatedSlugs: ['web-development', 'mobile-apps', 'branding'],
  },
  {
    slug: 'iot-solutions',
    icon: Cpu,
    title: 'IoT Solutions',
    category: 'Technology',
    tagline: 'Industrial IoT firmware, telemetry sensors, and real-time dashboards.',
    shortDesc:
      'Connecting hardware (ESP32, Raspberry Pi) to secure cloud telemetry dashboards via MQTT for smart agriculture, factories, and facilities.',
    whatIsIt: 'Custom embedded hardware firmware, MQTT data pipelines, industrial sensor calibration, and web telemetry monitoring.',
    whoNeedsIt: 'Industrial facilities, smart agriculture operations, energy providers, & logistics managers needing 24/7 remote monitoring.',
    whyChooseUs: 'Fail-safe offline data queuing, custom industrial enclosures, and real-time telemetry dashboards.',
    expectedOutcome: 'Instant automated fault alerts, 24/7 remote operational control, and 30% reduction in downtime costs.',
    accent: '#F97316',
    heroImg: '/img/services/ui-ux.webp',
    features: [
      'ESP32 & Raspberry Pi custom firmware',
      'MQTT & WebSocket telemetry data pipelines',
      'Real-time web monitoring dashboards',
      'Industrial sensor calibration & setups',
      'Automated SMS & email warning systems',
    ],
    technologies: ['ESP32', 'Raspberry Pi', 'MQTT', 'InfluxDB', 'Grafana', 'Node-RED'],
    process: [
      {
        title: 'Field Audit',
        desc: 'We inspect physical facility mounts, power sources, and network connectivity options.',
      },
      {
        title: 'Firmware & PCB',
        desc: 'We engineer custom embedded logic with hardware breadboard testing.',
      },
      {
        title: 'Deployment',
        desc: 'Industrial installation of calibrated sensor cabinets on-site.',
      },
      {
        title: 'Telemetry',
        desc: 'Connecting telemetry feeds to real-time alerting dashboards.',
      },
    ],
    outcomes: [
      'Real-time sensor telemetry',
      'Instant SMS/Email fault alerts',
      '30% lower equipment downtime',
    ],
    relatedSlugs: ['web-development', 'ux-design', 'mobile-apps'],
  },
  {
    slug: 'branding',
    icon: Layers,
    title: 'Branding',
    category: 'Design',
    tagline: 'Strategic visual identity systems that command enterprise authority.',
    shortDesc:
      'Logo mark engineering, typography guidelines, packaging concepts, and corporate brand books that establish instant market trust.',
    whatIsIt: 'Full visual identity creation — logo engineering, color token systems, brand voice guidelines, and print/digital collateral.',
    whoNeedsIt: 'Scaling companies, rebranding legacy businesses, & product teams launching new enterprise sub-brands.',
    whyChooseUs: 'Comprehensive vector asset packages, cohesive identity strategy, and market-ready brand guidelines.',
    expectedOutcome: 'Elevated customer perception, premium market positioning, and unified multi-channel visual authority.',
    accent: '#A855F7',
    heroImg: '/img/products/product-1.webp',
    features: [
      'Custom vector logo mark engineering',
      'Typography & color token systems',
      'Brand voice & editorial guidelines',
      'Corporate deck & collateral templates',
      'Packaging & digital product asset kits',
    ],
    technologies: ['Illustrator', 'Photoshop', 'InDesign', 'Figma', 'After Effects'],
    process: [
      {
        title: 'Brand Archetype',
        desc: 'Uncovering brand personality, target audience values, and market positioning.',
      },
      {
        title: 'Visual Directions',
        desc: 'Exploring distinct identity directions applied to real mockups.',
      },
      {
        title: 'Refinement',
        desc: 'Fine-tuning geometry, color contrast, and font pairings.',
      },
      {
        title: 'Brand Book',
        desc: 'Delivering complete asset packages with an explanatory style book.',
      },
    ],
    outcomes: [
      'Full vector asset library',
      'Complete brand style book',
      'Instant market trust boost',
    ],
    relatedSlugs: ['ux-design', 'digital-marketing', 'web-development'],
  },
  {
    slug: 'dpp',
    icon: Zap,
    title: 'Digital Product Passport (DPP)',
    category: 'Compliance',
    tagline: 'Digital Product Passports for EU ESPR & GS1 QR compliance.',
    shortDesc:
      'Software engines for EU ESPR compliance, GS1 Digital Link URL redirect resolvers, and multi-language product passport portals.',
    whatIsIt: 'Turnkey software platform for EU Digital Product Passport (DPP) compliance, incorporating GS1 Digital Link resolvers and supply chain data APIs.',
    whoNeedsIt: 'EU exporters, textile brands, battery manufacturers, & consumer electronics producers facing regulatory deadlines.',
    whyChooseUs: 'Turnkey GS1 compliant infrastructure, ERP/PIM API connectors, and future-proof regulatory updates.',
    expectedOutcome: '100% EU market compliance, seamless QR scan transparency, and frictionless cross-border customs entry.',
    accent: '#0D9488',
    heroImg: '/img/products/product-2.webp',
    features: [
      'EU ESPR regulatory compliance auditing',
      'GS1 Digital Link URL resolver engines',
      'Multi-language public product passports',
      'REST APIs connecting ERP & PIM systems',
      'QR code, RFID, and NFC tag integrations',
    ],
    technologies: ['GS1 Standards', 'Node.js', 'React', 'PostgreSQL', 'AWS API Gateway'],
    process: [
      {
        title: 'Regulation Check',
        desc: 'Auditing your product lines against current EU ESPR delegated act timelines.',
      },
      {
        title: 'Data Schema',
        desc: 'Structuring material origins, carbon footprint data, and recycling specs.',
      },
      {
        title: 'API Integration',
        desc: 'Connecting live inventory data to automated passport generators.',
      },
      {
        title: 'GS1 Deployment',
        desc: 'Generating GS1 QR redirect links ready for physical label printing.',
      },
    ],
    outcomes: [
      '100% EU ESPR market entry readiness',
      'GS1 Digital Link QR compatibility',
      'Automated supply chain data flow',
    ],
    relatedSlugs: ['web-development', 'iot-solutions', 'ux-design'],
  },
  {
    slug: 'staff-augmentation',
    icon: Users,
    title: 'Staff Augmentation',
    category: 'Scaling',
    tagline: 'Dedicated senior engineers integrated into your team in 48 hours.',
    shortDesc:
      'Add vetted mid-to-senior frontend, backend, QA, or DevOps engineers directly into your Slack, Jira, and daily standups.',
    whatIsIt: 'Dedicated software developer staffing — senior engineers who work as part of your internal engineering team under your direct management.',
    whoNeedsIt: 'CTOs and product leads who need to scale engineering speed fast without months of recruiter fees or HR overhead.',
    whyChooseUs: 'Rigorously vetted senior developers, 48-hour onboarding guarantee, and Lithuania/Dhaka cost advantages.',
    expectedOutcome: 'Engineers onboarded in under 10 days, 50% savings on domestic hiring costs, and accelerated feature velocity.',
    accent: '#EC4899',
    heroImg: '/img/products/product-3.webp',
    features: [
      'Pre-vetted senior frontend, backend & full-stack leads',
      'Direct integration into your Slack, Jira, & GitHub',
      'Flexible full-time or fractional developer models',
      'Zaynco handles payroll, HR, & compliance',
      'Instant developer replacement guarantee',
    ],
    technologies: ['React', 'Node.js', 'Python', 'Go', 'AWS', 'Docker', 'iOS/Android'],
    process: [
      {
        title: 'Requirements',
        desc: 'We analyze your tech stack, sprint process, and developer seniority needs.',
      },
      {
        title: 'Shortlist',
        desc: 'We present top-matched developer candidate profiles within 24 hours.',
      },
      {
        title: 'Technical Interview',
        desc: 'You interview candidates directly to evaluate coding skills and culture fit.',
      },
      {
        title: 'Onboarding',
        desc: 'Engineers join your Slack and GitHub setup with full developer access.',
      },
    ],
    outcomes: [
      'Onboarded in under 10 days',
      '50% reduction in hiring costs',
      'High developer retention rate',
    ],
    relatedSlugs: ['web-development', 'mobile-apps', 'ux-design'],
  },
];

// ── Products data ─────────────────────────────────────────────────────────────

export const PRODUCTS: Product[] = [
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
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);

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
      if (e.key === 'Escape' && activeDropdown) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [activeDropdown]);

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
  const isHome = location.pathname === '/' || location.pathname === '/home';
  const isHomeTop = isHome && !scrolled;
  const isDarkHeader = resolvedTheme === 'dark' || (isHome && !scrolled);
  const logoSrc = isDarkHeader ? logoWhite : logoDark;

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        background: scrolled ? 'var(--navbar-bg)' : 'transparent',
        backdropFilter: scrolled ? 'blur(22px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border)' : 'none',
      }}
      aria-label="Primary Navigation"
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" onMouseEnter={handleMouseLeave}>
          <img src={logoSrc} alt="Zaynco Solution Logo" className="h-7 w-auto object-contain" />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-7 h-full">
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
                  if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveDropdown(l.dropdownType as 'services' | 'about');
                  }
                }}
              >
                <Link
                  to={l.href}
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
                        className="absolute top-14 left-1/2 -translate-x-1/2 z-40 pointer-events-auto border rounded-2xl p-2.5 shadow-2xl mega-menu-glass w-72"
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

        <div className="hidden md:flex items-center gap-5">
          <ThemeToggle style={{ color: isDarkHeader ? '#ffffff' : 'var(--foreground)' }} />
          <Link
            to="/brief"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-display text-sm font-semibold transition-all duration-300 hover:gap-2.5 hover:shadow-lg"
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

        <div className="flex md:hidden items-center gap-4">
          <ThemeToggle style={{ color: isDarkHeader ? '#ffffff' : 'var(--foreground)' }} />
          <button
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
            className="absolute top-16 left-0 right-0 w-full z-40 pointer-events-auto border-t animate-none"
            style={{ borderColor: 'var(--border)' }}
            onMouseEnter={() => handleMouseEnter('services')}
            onMouseLeave={handleMouseLeave}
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
          className="md:hidden px-6 pb-6 pt-1 max-h-[85vh] overflow-y-auto"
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
            className="mt-5 flex items-center justify-center gap-2 py-3 rounded-full font-display font-semibold text-sm"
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

  const logoSrc = resolvedTheme === 'dark' ? logoWhite : logoDark;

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
              <div
                className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[0.78rem] leading-relaxed"
                style={{ color: 'var(--muted-foreground)' }}
              >
                <div>
                  <span className="block font-bold text-[var(--foreground)] mb-1">
                    {offices[0].label}
                  </span>
                  <span className="block mb-1 text-[0.72rem]">{offices[0].address}</span>
                  <a
                    href={`tel:${phone.replace(/[^0-9+]/g, '')}`}
                    className="block hover:text-primary transition-colors mt-1"
                  >
                    {phone}
                  </a>
                </div>
                <div>
                  <span className="block font-bold text-[var(--foreground)] mb-1">
                    {offices[1].label}
                  </span>
                  <span className="block mb-1 text-[0.72rem]">{offices[1].address}</span>
                  <a
                    href={`mailto:${email}`}
                    className="block hover:text-primary transition-colors mt-1"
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
            className="font-mono-z text-[0.65rem] tracking-wide"
            style={{ color: 'var(--muted-foreground)' }}
          >
            © {new Date().getFullYear()} Zaynco Solution. All rights reserved.
          </div>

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
  const on = (k: string) => settings[k] === '1' || settings[k] === 'true';

  const whatsapp =
    on('whatsappEnabled') && settings.whatsappNumber
      ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}${settings.whatsappPrefillMessage ? `?text=${encodeURIComponent(settings.whatsappPrefillMessage)}` : ''}`
      : null;
  const messenger = on('messengerEnabled') && settings.messengerUrl ? settings.messengerUrl : null;

  if (!whatsapp && !messenger) return null;

  const left = (settings.chatPosition || 'bottom-right') === 'bottom-left';

  const btn = (href: string, label: string, color: string, Icon: any) => (
    <a
      key={label}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-110"
      style={{ background: color, boxShadow: `0 6px 18px ${color}55` }}
    >
      <Icon size={20} aria-hidden="true" />
    </a>
  );

  return (
    <div
      className="fixed z-40 flex flex-col gap-3"
      style={{ bottom: 20, [left ? 'left' : 'right']: 20 } as React.CSSProperties}
    >
      {whatsapp && btn(whatsapp, 'Chat on WhatsApp', '#25D366', MessageCircle)}
      {messenger && btn(messenger, 'Chat on Messenger', '#0084FF', Send)}
    </div>
  );
}

// ── Component: SEO ────────────────────────────────────────────────────────────

export { SEO } from './components/seo/SEO';
