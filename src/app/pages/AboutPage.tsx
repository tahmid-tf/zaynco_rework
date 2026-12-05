import { useState } from 'react';
import type { CSSProperties } from 'react';
import DOMPurify from 'dompurify';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Building2,
  FileCheck2,
  Handshake,
  Layers,
  Mail,
  MapPin,
  MoveRight,
  Shield,
  UserRound,
  Users,
} from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { SEO } from '../_shared';
import { useCmsPage } from '../lib/cmsPage';
import { responsiveSrcSet } from '../lib/imageSources';
import { CountUpStats, parseCountUpValue, useEntrances } from '../lib/pageMotion';
import './AboutPage.css';

type SectionCopy = { label?: string; h2?: string; intro?: string };
type Metric = { value: string | number; label: string };
type Stat = { end: number; suffix?: string; label: string };
type Country = { name: string; flag?: string; img?: string; image?: string; logo?: string };
type CopyCard = { title: string; desc?: string };
type TimelineItem = CopyCard & { phase?: string; year?: string; icon?: string };
type TeamMember = { name: string; role: string; bio?: string; img?: string; avatar?: string };
type Office = { city: string; type?: string; address?: string; timezone?: string; email?: string };

interface AboutContent {
  hero?: { label?: string; title_lines?: string[]; subtitle?: string };
  credentials?: CopyCard & { button_url?: string; button_label?: string };
  stats?: Stat[];
  countries?: SectionCopy & { items?: Country[] };
  values?: SectionCopy & { items?: CopyCard[] };
  story?: SectionCopy & {
    h2_lines?: string[];
    metric_chips?: Metric[];
    timeline?: TimelineItem[];
    items?: TimelineItem[];
  };
  team?: SectionCopy & { members?: TeamMember[] };
  offices?: SectionCopy & {
    desc?: string;
    points?: (string | { text: string })[];
    items?: Office[];
  };
  cta?: {
    label?: string;
    h2_lines?: string[];
    desc?: string;
    buttons?: { label: string; url: string }[];
  };
}

interface AboutPageData {
  content_json?: AboutContent | string;
  seo_title?: string;
  seo_desc?: string;
  canonical_url?: string;
  og_title?: string;
  og_desc?: string;
  og_image?: string;
  og_image_alt?: string;
  robots?: string;
}

const TIMELINE = [
  {
    phase: 'Phase 01',
    title: 'Foundations in Systems Engineering',
    desc: 'We began as an engineering collective specialising in custom APIs, cloud optimisation, and high-performance backend systems. This foundation shaped our reputation for solving complex technical challenges and delivering reliable, scalable solutions.',
    icon: Award,
  },
  {
    phase: 'Phase 02',
    title: 'Building Our Dhaka Engineering Hub',
    desc: 'We established our core engineering hub in Dhaka, bringing together specialists in systems architecture, UX/UI, and full-stack development. This expanded our ability to support growing B2B and B2C businesses as a long-term technology partner.',
    icon: Users,
  },
  {
    phase: 'Phase 03',
    title: 'Productisation & Hybrid Service Model',
    desc: 'We evolved beyond traditional consulting into a hybrid service and product model. By developing reusable engineering frameworks and scalable SaaS solutions such as LaunchKit, we streamlined delivery and reduced time-to-market for new digital products.',
    icon: Briefcase,
  },
  {
    phase: 'Phase 04',
    title: 'Global Expansion & Scale',
    desc: 'We expanded internationally with a European presence in Vilnius, Lithuania, supporting clients across Europe, Asia, and North America. Today, our distributed teams combine regional expertise to build high-performance software, IoT networks, and scalable digital platforms.',
    icon: Shield,
  },
];

// ── Values Data ───────────────────────────────────────────────────────────────

const VALUES = [
  {
    title: 'Transparency',
    desc: 'Clear communication from day one. We keep scope, timelines, costs, and progress visible, so you always know where your project stands.',
  },
  {
    title: 'Engineering Excellence',
    desc: 'We build beyond the quick fix. Every solution is designed for performance, security, maintainability, and long-term scale.',
  },
  {
    title: 'Ownership',
    desc: 'We treat your product like our own. We take responsibility for challenges, decisions, and delivery instead of simply completing assigned tasks.',
  },
  {
    title: 'Long-Term Partnership',
    desc: 'We build for what comes next. From launch to future growth, we stay focused on creating technology that evolves with your business.',
  },
];

// ── Team Data ─────────────────────────────────────────────────────────────────

const TEAM = [
  {
    name: 'Nakib Zaman',
    role: 'Founder & CEO',
    bio: 'Visionary founder and technology executive leading strategic growth, B2B partnerships, and product innovation.',
    img: '/uploads/team/nakib-zaman-jpg.webp',
    location: 'Dhaka Hub',
  },
  {
    name: 'Riashad Noor',
    role: 'Co-Founder & CTO',
    bio: 'Chief architect directing cloud infrastructure, software engineering, enterprise systems, and product development.',
    img: '/uploads/riashad-noor-headshot-2-31e7a6.webp',
    location: 'Dhaka Hub',
  },
  {
    name: 'Md. Khalid Hossain',
    role: 'Head of Business',
    bio: 'Business development leader driving international client relations, market expansion, and strategic B2B accounts.',
    img: '/uploads/team/riashad-noor-jpg.webp',
    location: 'Dhaka Hub',
  },
  {
    name: 'Monirul Islam',
    role: 'Head of Brand & Marketing',
    bio: 'Brand and digital marketing strategist overseeing search optimization, campaign performance, and corporate identity.',
    img: '/uploads/team/khalid-hossain-jpg.webp',
    location: 'Dhaka Hub',
  },
  {
    name: 'Hasibul Hasan Shanto',
    role: 'Admin & Commercial',
    bio: 'Commercial and operations specialist managing administrative compliance, vendor procurement, and project logistics.',
    img: '/uploads/shnato-5c7cd9.webp',
    location: 'Dhaka Hub',
  },
  {
    name: 'Abtahi Rahman',
    role: 'Visualizer & Creative Lead',
    bio: 'Creative designer leading UI/UX design, visual identity concepts, motion design, and digital art direction.',
    img: '/uploads/abtahi-rahman-headshot-de5392.webp',
    location: 'Dhaka Hub',
  },
  {
    name: 'Md. Torikul Islam',
    role: 'Sys & Dev Ops Engineer',
    bio: 'DevOps specialist managing automated deployment pipelines, cloud infrastructure, Docker, and Kubernetes clusters.',
    img: '/uploads/rehatur-rahman-38fd26.webp',
    location: 'Dhaka Hub',
  },
  {
    name: 'Md. Golam Kibria',
    role: 'Embedded System Engineer',
    bio: 'Hardware architect specializing in custom microcontrollers, IoT sensor telemetry networks, and PCB engineering.',
    img: '/uploads/team/monirul-islam-jpg.webp',
    location: 'Dhaka Hub',
  },
];

// ── Default Countries Data ───────────────────────────────────────────────────

const DEFAULT_COUNTRIES: Country[] = [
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

// ── Offices Data ──────────────────────────────────────────────────────────────

const OFFICES = [
  {
    city: 'Dhaka, Bangladesh',
    type: 'HQ & Engineering Hub',
    address: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur, Dhaka-1207, Bangladesh',
    timezone: 'GMT+6 (9:00 AM - 6:00 PM CET)',
    email: 'hello@zaynco.com',
  },
  {
    city: 'Vilnius, Lithuania',
    type: 'EU Operations Hub',
    address: 'Zaynco LLC, Vilnius, Girulių g. 5, LT-12124',
    timezone: 'GMT+3 / GMT+2 (9:00 AM - 6:00 PM CET)',
    email: 'hello@zaynco.com',
  },
];

const aboutSchema = {
  '@context': 'https://schema.org',
  '@type': 'Corporation',
  name: 'Zaynco Solution',
  url: 'https://zaynco.com',
  logo: 'https://zaynco.com/assets/zaynco-llc-logo.png',
  description:
    'Zaynco is a cross-border software engineering and digital product agency operating from Dhaka, Bangladesh and Vilnius, Lithuania.',
  address: [
    {
      '@type': 'PostalAddress',
      streetAddress: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur',
      addressLocality: 'Dhaka',
      postalCode: '1207',
      addressCountry: 'BD',
    },
    {
      '@type': 'PostalAddress',
      streetAddress: 'Girulių g. 5',
      addressLocality: 'Vilnius',
      postalCode: 'LT-12124',
      addressCountry: 'LT',
    },
  ],
};

const DEFAULT_STATS: Stat[] = [
  { end: 120, suffix: '+', label: 'Projects Delivered' },
  { end: 8, suffix: '+', label: 'Years of Excellence' },
  { end: 50, suffix: '+', label: 'Happy Clients' },
  { end: 2, label: 'Global Hubs' },
];

const DEFAULT_ACTIONS = [
  { label: 'Start a Project', url: '/#contact' },
  { label: 'Our Company Profile', url: '/profile' },
];

const STORY_ICONS = new Map([
  ['Award', Award],
  ['Users', Users],
  ['Briefcase', Briefcase],
  ['Shield', Shield],
]);

const VALUE_ICONS = [CheckCircle2, Layers, Shield, Handshake];

function RichCopy({ text, className = '' }: { text?: string; className?: string }) {
  if (!text) return null;
  const classes = 'about-copy ' + className;
  if (text.trimStart().startsWith('<')) {
    return (
      <div className={classes} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(text) }} />
    );
  }
  return <p className={classes}>{text}</p>;
}

function AboutHeading({ id, label, title }: { id: string; label: string; title: string }) {
  return (
    <div className="about-heading">
      <p className="home-kicker">{label}</p>
      <h2 id={id}>{title}</h2>
    </div>
  );
}

// flagcdn serves fixed widths; the flags are shown at 24px, so 40px and 80px cover 1x and 2x.
function flagSources(flag: string) {
  const match = /^(https:\/\/flagcdn\.com\/)w\d+(\/.+)$/.exec(flag);
  if (!match) return { src: flag };
  const [, origin, file] = match;
  return { src: `${origin}w40${file}`, srcSet: `${origin}w80${file} 2x` };
}

const TEAM_PHOTO_SIZES = '(max-width: 530px) calc(100vw - 40px), (max-width: 959px) 46vw, 300px';

function TeamPhoto({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="about-team-photo">
      {src && !failed ? (
        <img
          src={src}
          srcSet={responsiveSrcSet(src)}
          sizes={TEAM_PHOTO_SIZES}
          alt={name}
          width="400"
          height="400"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <UserRound size={40} aria-hidden="true" />
      )}
    </div>
  );
}

export function AboutPage() {
  const { page: pageData, heroReady } = useCmsPage<AboutPageData>('about');
  const entranceRef = useEntrances();
  const { hash } = useLocation();
  // Off-screen sections skip rendering until needed, unless the visit targets a section.
  const [lazySections] = useState(() => !hash);

  const copy = typeof pageData?.content_json === 'object' ? pageData.content_json : undefined;
  const { hero, credentials, countries, values, story, team, offices, cta } = copy ?? {};
  const heroTitle = hero?.title_lines?.filter((line) => line.trim());
  const heroLines = heroTitle?.length
    ? heroTitle
    : ['Designing, Building & Growing Digital Products With', 'Clarity, Craft & Trust'];
  const stats = copy?.stats ?? DEFAULT_STATS;
  const countryItems = countries?.items ?? DEFAULT_COUNTRIES;
  const milestones = story?.timeline ?? story?.items ?? TIMELINE;
  const storyMetrics = (
    story?.metric_chips ?? [
      { value: '100%', label: 'IP Ownership' },
      { value: '99.8%', label: 'SLA Delivery' },
    ]
  ).map(({ value, label }) => parseCountUpValue(value, label));
  const teamMembers: TeamMember[] = team?.members?.length ? team.members : TEAM;
  const officeItems: Office[] = offices?.items ?? OFFICES;
  const hubCities = officeItems.map((office) => office.city.split(',')[0].trim()).filter(Boolean);
  const valueItems = values?.items ?? VALUES;

  return (
    <div className={'zayn-about' + (lazySections ? ' about-lazy-sections' : '')}>
      <SEO
        title={pageData?.seo_title || 'About Our Agency'}
        description={
          pageData?.seo_desc ||
          'Zaynco is a software engineering and digital agency operating from Dhaka and Vilnius. We combine transparency, trust, and deep technical execution to scale digital platforms.'
        }
        schema={aboutSchema}
        canonicalUrl={pageData?.canonical_url}
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />

      <section className="about-hero" aria-labelledby="about-title">
        <div className="home-wrap about-hero-grid">
          <div className="about-hero-copy" data-hero-ready={heroReady ? '' : undefined}>
            <p className="home-kicker">{hero?.label || 'About Zaynco'}</p>
            <h1 id="about-title">
              {heroLines.map((line, index) => (
                <span key={index}>{line} </span>
              ))}
            </h1>
            <p className="about-copy about-hero-description">
              {hero?.subtitle ||
                'Zaynco is a full-stack digital partner for ambitious businesses worldwide — engineering, design, and marketing working as one team to build scalable platforms, mobile apps, and industrial IoT systems that perform.'}
            </p>
          </div>
          <div className="about-hero-visual">
            <div className="about-hero-photo home-rounded">
              <img
                src="/img/home-about.webp"
                alt=""
                width="600"
                height="600"
                fetchPriority="high"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="home-wrap about-overview">
        <section
          ref={entranceRef}
          className="about-credentials home-feature-card home-rounded"
          aria-labelledby="about-credentials-title"
        >
          <span className="home-icon-tile about-credentials-icon" aria-hidden="true">
            <FileCheck2 size={23} />
          </span>
          <div>
            <h2 id="about-credentials-title">{credentials?.title || 'Our Business Credentials'}</h2>
            <RichCopy
              text={
                credentials?.desc ||
                'Explore our core capabilities, detailed organogram, verified client testimonials, and industry technology methodologies in our official 2026 Company Profile.'
              }
            />
          </div>
          <Link
            to={credentials?.button_url || '/profile'}
            className="home-button home-button-accent"
          >
            {credentials?.button_label || 'View Our Credentials'}
            <MoveRight className="home-action-arrow" size={17} aria-hidden="true" />
          </Link>
        </section>

        {stats.length > 0 && (
          <CountUpStats
            stats={stats}
            entranceRef={entranceRef}
            start={heroReady}
            className="home-stats about-stats"
          />
        )}
      </div>

      <section className="home-section home-surface-alt" aria-labelledby="about-countries-title">
        <div className="home-wrap about-footprint">
          <div ref={entranceRef}>
            <AboutHeading
              id="about-countries-title"
              label={countries?.label || 'Global Footprint'}
              title={countries?.h2 || 'Countries We Worked In'}
            />
            <RichCopy
              text={
                countries?.intro ||
                'Delivering high-performance software engineering, enterprise portals, and product solutions across international borders.'
              }
            />
            {countryItems.length > 0 && (
              <p className="about-country-total">
                <strong>{countryItems.length}</strong>
                <span>Countries served from {hubCities.length || 1} hubs</span>
              </p>
            )}
          </div>
          {countryItems.length > 0 && (
            <ul ref={entranceRef} className="about-country-grid">
              {countryItems.map((country, index) => {
                const flag = country.flag || country.img || country.image || country.logo;
                return (
                  <li key={country.name} style={{ '--home-stagger': index } as CSSProperties}>
                    {flag && (
                      <span className="about-country-flag" aria-hidden="true">
                        <img
                          {...flagSources(flag)}
                          alt=""
                          width="28"
                          height="28"
                          loading="lazy"
                          decoding="async"
                        />
                      </span>
                    )}
                    <span>{country.name}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="home-section" aria-labelledby="about-values-title">
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head">
            <AboutHeading
              id="about-values-title"
              label={values?.label || 'Our Core Values'}
              title={values?.h2 || 'How We Work and Deliver'}
            />
            <RichCopy
              text={
                values?.intro ||
                "Our values aren't slogans we post on a wall — they represent the actual operational principles we hold ourselves to every day."
              }
            />
          </div>
          <ul className="about-card-grid about-value-grid">
            {valueItems.map((value, index) => {
              const Icon = VALUE_ICONS[index % VALUE_ICONS.length];
              return (
                <li
                  key={value.title}
                  ref={entranceRef}
                  className="home-feature-card home-rounded about-value"
                >
                  <div className="about-card-top">
                    <span className="home-icon-tile about-card-icon" aria-hidden="true">
                      <Icon size={22} />
                    </span>
                  </div>
                  <h3>{value.title}</h3>
                  <RichCopy text={value.desc} />
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        className="home-section home-surface-alt about-story"
        aria-labelledby="about-story-title"
      >
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head">
            <AboutHeading
              id="about-story-title"
              label={story?.label || 'Our Story'}
              title={
                story?.h2_lines?.join(' ').trim() || story?.h2 || 'The Evolution of Zaynco Solution'
              }
            />
            <RichCopy
              text={
                story?.intro ||
                'From a collaborative of engineering specialists to an integrated transnational agency, we continue to design, build, and scale mission-critical systems and digital product ecosystems.'
              }
            />
          </div>
          <ol
            ref={entranceRef}
            className="about-story-track"
            data-layout={milestones.length <= 4 ? 'row' : 'column'}
            style={{ '--story-count': milestones.length } as CSSProperties}
            role="list"
          >
            {milestones.map((milestone, index) => {
              const Icon =
                (typeof milestone.icon === 'string'
                  ? STORY_ICONS.get(milestone.icon)
                  : milestone.icon) ??
                TIMELINE[index]?.icon ??
                Award;
              const phase = milestone.phase || ('year' in milestone ? milestone.year : undefined);
              return (
                <li
                  key={phase || index}
                  className="about-story-step"
                  style={{ '--home-stagger': index } as CSSProperties}
                >
                  <span className="about-story-node" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <div className="about-story-body">
                    {phase && <p className="about-story-phase">{phase}</p>}
                    <h3>{milestone.title}</h3>
                    <RichCopy text={milestone.desc} />
                  </div>
                </li>
              );
            })}
          </ol>
          {storyMetrics.length > 0 && (
            <CountUpStats
              stats={storyMetrics}
              entranceRef={entranceRef}
              start
              delayMs={150}
              className="home-stats about-stats about-story-metrics"
            />
          )}
        </div>
      </section>

      <section className="home-section" aria-labelledby="about-team-title">
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head">
            <AboutHeading
              id="about-team-title"
              label={team?.label || 'Our Leadership'}
              title={team?.h2 || 'Meet the Team'}
            />
            <RichCopy
              text={
                team?.intro ||
                'A collaborative, cross-border team combining business strategy, technical architecture, and interactive design.'
              }
            />
          </div>
          <ul className="about-card-grid">
            {teamMembers.map((member, index) => {
              const src = member.img || member.avatar;
              return (
                <li
                  key={member.name}
                  ref={entranceRef}
                  className="home-feature-card home-rounded about-team-card"
                >
                  <TeamPhoto key={src} src={src} name={member.name} />
                  <div className="about-team-copy">
                    <h3>{member.name}</h3>
                    <p className="about-meta">{member.role}</p>
                    <RichCopy text={member.bio || TEAM[index]?.bio} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="home-section home-surface-alt" aria-labelledby="about-offices-title">
        <div className="home-wrap about-offices">
          <div ref={entranceRef}>
            <AboutHeading
              id="about-offices-title"
              label={offices?.label || 'Global Operations'}
              title={offices?.h2 || 'Our Dual Hubs'}
            />
            <RichCopy
              text={
                offices?.desc ||
                'By establishing offices in both South Asia and Europe, Zaynco ensures 18 hours of daily operational coverage and robust compliance with EU regulations.'
              }
            />
            <ul className="about-office-points">
              {(
                offices?.points ?? [
                  'Continuous 18h client support coverage',
                  'Fully GDPR compliant data architectures',
                ]
              ).map((point, index) => {
                const text = typeof point === 'string' ? point : point?.text;
                const Icon = index === 0 ? Clock : Shield;
                return (
                  text && (
                    <li key={index}>
                      <span className="home-icon-tile" aria-hidden="true">
                        <Icon size={17} />
                      </span>
                      {text}
                    </li>
                  )
                );
              })}
            </ul>
          </div>
          <ul className="about-office-grid">
            {officeItems.map((office) => (
              <li
                key={office.city}
                ref={entranceRef}
                className="home-feature-card home-rounded about-office-card"
              >
                <div className="about-card-top">
                  <span className="home-icon-tile about-card-icon" aria-hidden="true">
                    <Building2 size={22} />
                  </span>
                  {office.type && <p className="about-office-type">{office.type}</p>}
                </div>
                <h3>{office.city}</h3>
                <dl className="about-office-details">
                  {office.address && (
                    <div>
                      <dt>
                        <MapPin size={16} aria-hidden="true" />
                        Address
                      </dt>
                      <dd>{office.address}</dd>
                    </div>
                  )}
                  {office.timezone && (
                    <div>
                      <dt>
                        <Clock size={16} aria-hidden="true" />
                        Hours / Timezone
                      </dt>
                      <dd>{office.timezone}</dd>
                    </div>
                  )}
                </dl>
                {office.email && (
                  <a className="about-office-email" href={'mailto:' + office.email}>
                    <Mail size={16} aria-hidden="true" />
                    {office.email}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ═══ EDITORIAL POLICY & TRUST SIGNALS (E-E-A-T SECTION) — COMMENTED OUT AS REQUESTED
      <section id="editorial-policy" className="py-20 md:py-28 relative border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <SectionLabel>E-E-A-T &amp; Trust Credentials</SectionLabel>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-[var(--foreground)] leading-tight">
                Editorial Policy &amp; Architectural Rigor
              </h2>
              <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                Every technical guide, cloud comparison, and software architecture blueprint published by Zaynco Solution undergoes rigorous verification by our engineering council and senior systems architects before publication.
              </p>

              <div className="p-6 rounded-2xl border border-white/10 bg-[var(--card)] space-y-4">
                <h3 className="font-display text-base font-bold text-[var(--foreground)]">Verified Trust Signals</h3>
                <ul className="space-y-3 text-xs text-[var(--muted-foreground)]">
                  <li className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span><strong>BASIS Member Firm</strong>: Government Registered (Reg # G988)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                    <span><strong>D-U-N-S Registered</strong>: Verified Business Entity (Zaynco LLC)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                    <span><strong>ISO 27001 &amp; OWASP</strong>: Enterprise Security Standard Practices</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span><strong>Clutch Verified</strong>: 4.9/5 ★★★★★ Industry Rating</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-8 p-8 rounded-3xl border border-white/10 bg-[var(--card)]">
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  Editorial Standards &amp; Peer Review
                </h3>
                <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                  Articles, benchmarks, and technical documentation are produced by our in-house <strong>Staff Correspondent</strong> team (Technical Writers &amp; Infrastructure Analysts) and peer-reviewed by senior DevOps leads. We maintain strict independence with zero sponsored content or paid bias.
                </p>
              </div>

              <div className="space-y-3 border-t border-white/10 pt-6">
                <h3 className="font-display text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  Physical Presence &amp; Verification
                </h3>
                <p className="text-xs leading-relaxed text-[var(--muted-foreground)] mb-3">
                  Zaynco Solution maintains physical engineering hubs and registered office locations across Asia and Europe:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[var(--muted-foreground)]">
                  <div className="p-4 rounded-xl border border-white/10 bg-black/20">
                    <strong className="block text-[var(--foreground)] mb-1">Dhaka HQ (Bangladesh)</strong>
                    <address className="not-italic leading-relaxed text-[0.72rem]">
                      4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur, Dhaka-1207<br />
                      Phone: +8801701754390 | Email: hello@zaynco.com
                    </address>
                  </div>
                  <div className="p-4 rounded-xl border border-white/10 bg-black/20">
                    <strong className="block text-[var(--foreground)] mb-1">Vilnius Office (Lithuania)</strong>
                    <address className="not-italic leading-relaxed text-[0.72rem]">
                      Gedimino pr. 20, Vilnius 01103, Lithuania<br />
                      European Union Technology Hub &amp; Compliance Center
                    </address>
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-white/10 pt-6">
                <h3 className="font-display text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  Content Freshness &amp; Revision Log
                </h3>
                <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                  All articles undergo quarterly technical reviews. The publication and last modified timestamps (<time dateTime="2026-07-31">July 31, 2026</time>) are transparently embedded in both visual page metadata and Schema.org microdata JSON-LD schemas.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      */}

      <section className="home-section about-cta" aria-labelledby="about-cta-title">
        <div ref={entranceRef} className="home-wrap about-cta-panel">
          <div>
            <AboutHeading
              id="about-cta-title"
              label={cta?.label || 'Work With Us'}
              title={cta?.h2_lines?.join(' ').trim() || "Let's Build Something Great Together"}
            />
            <RichCopy
              text={
                cta?.desc ||
                'Whether you need to outsource an entire engineering stack, design an interactive interface, or scale your reach, we have the team to make it happen.'
              }
            />
          </div>
          <div className="home-actions">
            {(cta?.buttons ?? DEFAULT_ACTIONS).map(({ url, label }, index) => (
              <Link
                key={index}
                to={url}
                className={
                  'home-button ' + (index === 0 ? 'home-button-accent' : 'home-button-outline')
                }
              >
                {label} <MoveRight className="home-action-arrow" size={17} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
