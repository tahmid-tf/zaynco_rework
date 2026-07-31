import { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router';
import { motion, useInView } from 'motion/react';
import {
  Shield,
  CheckCircle2,
  Users,
  MapPin,
  Mail,
  ArrowRight,
  Clock,
  Award,
  Briefcase,
  FileText,
} from 'lucide-react';
import { PageHero, SectionLabel, TiltCard, useCounter, SEO } from '../_shared';

// ── Local Stat Counter ─────────────────────────────────────────────────────────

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
        className="font-mono-z text-[0.62rem] uppercase tracking-[0.22em] mt-2"
        style={{ color: 'var(--muted-foreground)' }}
      >
        {label}
      </div>
    </div>
  );
}

// ── Timeline Data ─────────────────────────────────────────────────────────────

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

// ── Offices Data ──────────────────────────────────────────────────────────────

const OFFICES = [
  {
    city: 'Dhaka, Bangladesh',
    type: 'HQ & Engineering Hub',
    address: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur, Dhaka-1207, Bangladesh',
    timezone: 'GMT+6 (9:00 AM - 6:00 PM CET)',
    email: 'hello@zaynco.com',
    accent: '#2776ea',
  },
  {
    city: 'Vilnius, Lithuania',
    type: 'EU Operations Hub',
    address: 'Zaynco LLC, Vilnius, Girulių g. 5, LT-12124',
    timezone: 'GMT+3 / GMT+2 (9:00 AM - 6:00 PM CET)',
    email: 'hello@zaynco.com',
    accent: '#00E8FF',
  },
];

export function AboutPage() {
  const storyRef = useRef<HTMLDivElement>(null);
  const storyInView = useInView(storyRef, { once: true, margin: '-40px' });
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

  const ICON_MAP: Record<string, any> = {
    Award,
    Users,
    Briefcase,
    Shield,
  };

  useEffect(() => {
    fetch('/api/pages/about')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch((err) => console.error('Failed to fetch about page data:', err));
  }, []);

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

  return (
    <>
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
      {/* ═══ HERO SECTION */}
      <PageHero
        label={pageData?.content_json?.hero?.label || 'About Zaynco'}
        title={
          pageData?.content_json?.hero?.title_lines ? (
            <>
              {pageData.content_json.hero.title_lines.map((line: string, i: number) => (
                <span key={i}>
                  {i > 0 && <br />}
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
                </span>
              ))}
            </>
          ) : (
            <>
              {'Designing, Building & Growing Digital Products With'}
              <br />
              <span
                style={{
                  background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Clarity, Craft & Trust
              </span>
            </>
          )
        }
        subtitle={
          pageData?.content_json?.hero?.subtitle ||
          'Zaynco is a full-stack digital partner for ambitious businesses worldwide — engineering, design, and marketing working as one team to build scalable platforms, mobile apps, and industrial IoT systems that perform.'
        }
      />

      {/* ── Credentials Action Card */}
      <section className="relative z-10 max-w-7xl mx-auto px-5 lg:px-8 mb-12">
        <div
          className="rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6"
          style={{
            background: 'var(--card)',
            border: '1px solid var(--border)',
            backdropFilter: 'blur(14px)',
          }}
        >
          <div>
            <h2
              className="font-display font-bold text-lg mb-2"
              style={{ color: 'var(--foreground)' }}
            >
              {pageData?.content_json?.credentials?.title || 'Our Business Credentials'}
            </h2>
            <p className="text-xs max-w-xl" style={{ color: 'var(--muted-foreground)' }}>
              {pageData?.content_json?.credentials?.desc?.startsWith('<') ? (
                <span
                  dangerouslySetInnerHTML={{ __html: pageData.content_json.credentials.desc }}
                />
              ) : (
                pageData?.content_json?.credentials?.desc ||
                'Explore our core capabilities, detailed organogram, verified client testimonials, and industry technology methodologies in our official 2026 Company Profile.'
              )}
            </p>
          </div>
          <Link
            to={pageData?.content_json?.credentials?.button_url || '/profile'}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full font-display font-semibold text-xs transition-all duration-300 hover:gap-3.5 hover:shadow-2xl flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg,#2776ea 0%,#00E8FF 100%)',
              color: '#fff',
              boxShadow: '0 8px 32px rgba(39,118,234,0.3)',
            }}
          >
            {pageData?.content_json?.credentials?.button_label || 'View Our Credentials'}{' '}
            <ArrowRight size={13} />
          </Link>
        </div>
      </section>

      {/* ═══ STATS SECTION */}
      <section className="py-12 relative z-10" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            {pageData?.content_json?.stats ? (
              pageData.content_json.stats.map((s: any, idx: number) => (
                <StatCounter key={idx} end={s.end} suffix={s.suffix} label={s.label} />
              ))
            ) : (
              <>
                <StatCounter end={120} suffix="+" label="Projects Delivered" />
                <StatCounter end={8} suffix="+" label="Years of Excellence" />
                <StatCounter end={50} suffix="+" label="Happy Clients" />
                <StatCounter end={2} suffix="" label="Global Hubs" />
              </>
            )}
          </div>
        </div>
      </section>

      {/* ═══ COUNTRIES WE WORKED IN (Auto-Scrolling Marquee) */}
      <section
        className="py-14 md:py-20 relative overflow-hidden border-b z-10"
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

        <div className="max-w-7xl mx-auto px-5 lg:px-8 mb-10 text-center">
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

      {/* ═══ VALUES SECTION */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 85% 50%, rgba(0,232,255,0.06) 0%, transparent 60%)',
          }}
        />
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="mb-16 text-center max-w-xl mx-auto">
            <SectionLabel>
              {pageData?.content_json?.values?.label || 'Our Core Values'}
            </SectionLabel>
            <h2
              className="font-display text-3xl md:text-4xl font-bold mb-4"
              style={{ color: 'var(--foreground)' }}
            >
              {pageData?.content_json?.values?.h2 || 'How We Work and Deliver'}
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
              {pageData?.content_json?.values?.intro?.startsWith('<') ? (
                <span dangerouslySetInnerHTML={{ __html: pageData.content_json.values.intro }} />
              ) : (
                pageData?.content_json?.values?.intro ||
                "Our values aren't slogans we post on a wall — they represent the actual operational principles we hold ourselves to every day."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {(pageData?.content_json?.values?.items || VALUES).map((val: any, i: number) => (
              <motion.div
                key={val.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="h-full"
              >
                <TiltCard
                  className="relative rounded-2xl p-6 h-full transition-all duration-300 flex flex-col justify-between"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    backdropFilter: 'blur(14px)',
                  }}
                >
                  <div>
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
                      style={{
                        background: 'var(--border)',
                        border: '1px solid rgba(39,118,234,0.3)',
                      }}
                    >
                      <CheckCircle2 size={18} style={{ color: '#2776ea' }} />
                    </div>
                    <h3
                      className="font-display text-lg font-bold mb-3"
                      style={{ color: 'var(--foreground)' }}
                    >
                      {val.title}
                    </h3>
                    <div
                      className="text-xs leading-relaxed content-rich"
                      style={{ color: 'var(--muted-foreground)', lineHeight: '1.7' }}
                    >
                      {val.desc?.startsWith('<') ? (
                        <span dangerouslySetInnerHTML={{ __html: val.desc }} />
                      ) : (
                        val.desc
                      )}
                    </div>
                  </div>
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 hover:opacity-100 transition-opacity pointer-events-none"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(0,232,255,0.25)' }}
                  />
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ TIMELINE / STORY */}
      <section
        className="py-24 md:py-32 relative bg-opacity-[0.015]"
        style={{ background: 'rgba(39,118,234,0.01)' }}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12 items-start" ref={storyRef}>
            <div className="md:sticky md:top-28 md:col-span-1 relative">
              {/* Decorative radial glow behind text */}
              <div
                className="absolute -top-12 -left-12 w-48 h-48 rounded-full pointer-events-none opacity-20 blur-3xl"
                style={{
                  background: 'radial-gradient(circle, rgba(39,118,234,0.3) 0%, transparent 70%)',
                }}
              />

              <SectionLabel>{pageData?.content_json?.story?.label || 'Our Story'}</SectionLabel>
              <h2
                className="font-display font-bold mb-6"
                style={{
                  fontSize: 'clamp(2rem,4vw,2.8rem)',
                  color: 'var(--foreground)',
                  lineHeight: 1.1,
                }}
              >
                {pageData?.content_json?.story?.h2_lines ? (
                  <>
                    {pageData.content_json.story.h2_lines.map((line: string, i: number) => (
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
                    The Evolution of
                    <br />
                    <span
                      style={{
                        background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                      }}
                    >
                      Zaynco Solution
                    </span>
                  </>
                )}
              </h2>
              <p
                className="text-xs leading-relaxed mb-8"
                style={{ color: 'var(--muted-foreground)', lineHeight: '1.8' }}
              >
                {pageData?.content_json?.story?.intro?.startsWith('<') ? (
                  <span dangerouslySetInnerHTML={{ __html: pageData.content_json.story.intro }} />
                ) : (
                  pageData?.content_json?.story?.intro ||
                  'From a collaborative of engineering specialists to an integrated transnational agency, we continue to design, build, and scale mission-critical systems and digital product ecosystems.'
                )}
              </p>

              {/* Minimalist interactive metrics for depth */}
              <div
                className="grid grid-cols-2 gap-x-4 gap-y-6 pt-8 border-t relative z-10"
                style={{ borderColor: 'var(--border)' }}
              >
                {(
                  pageData?.content_json?.story?.metric_chips || [
                    { value: '100%', label: 'IP Ownership' },
                    { value: '99.8%', label: 'SLA Delivery' },
                  ]
                ).map((chip: any, idx: number) => (
                  <div key={idx}>
                    <div
                      className="font-display text-lg font-bold mb-0.5"
                      style={{ color: 'var(--foreground)' }}
                    >
                      {chip.value}
                    </div>
                    <div className="font-mono-z text-[0.55rem] uppercase tracking-wider text-[var(--muted-foreground)]">
                      {chip.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 pt-2">
              {(
                pageData?.content_json?.story?.timeline ||
                pageData?.content_json?.story?.items ||
                TIMELINE
              ).map((item: any, i: number, arr: any[]) => {
                const Icon = ICON_MAP[item.icon] || TIMELINE[i]?.icon || Award;
                return (
                  <motion.div
                    key={item.phase || item.year || i}
                    initial={{ opacity: 0, x: 30 }}
                    animate={storyInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: i * 0.12, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="relative flex gap-6 items-start group"
                  >
                    {/* Left Column: Icon Circle & Glowing Connector Line */}
                    <div className="flex flex-col items-center flex-shrink-0 mt-1">
                      <div
                        className="w-11 h-11 rounded-full flex items-center justify-center border transition-all duration-300 group-hover:border-[#2776ea] group-hover:shadow-[0_0_15px_rgba(39,118,234,0.35)]"
                        style={{
                          borderColor: 'var(--border)',
                          background: 'var(--card)',
                          backdropFilter: 'blur(8px)',
                        }}
                      >
                        <Icon
                          size={16}
                          className="text-[#2776ea] transition-transform duration-300 group-hover:scale-110"
                          aria-hidden="true"
                        />
                      </div>
                      {i < arr.length - 1 && (
                        <div
                          className="w-[2px] flex-1 min-h-[96px] my-3"
                          style={{
                            background:
                              'linear-gradient(to bottom, #2776ea, rgba(39,118,234,0.15) 75%, transparent)',
                          }}
                        />
                      )}
                    </div>

                    {/* Right Column: Premium Card Content */}
                    <div className="pb-10 flex-1">
                      <div
                        className="p-6 md:p-7 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl border"
                        style={{
                          background: 'var(--card)',
                          borderColor: 'var(--border)',
                          backdropFilter: 'blur(14px)',
                          boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.2)',
                        }}
                      >
                        {/* Title & Phase */}
                        <div className="flex flex-wrap items-baseline gap-3 mb-2.5">
                          <span className="font-display text-2xl font-black tracking-tight text-[#2776ea]">
                            {item.phase || item.year}
                          </span>
                          <h3
                            className="font-display text-base font-bold"
                            style={{ color: 'var(--foreground)' }}
                          >
                            {item.title}
                          </h3>
                        </div>
                        {/* Description */}
                        <div
                          className="text-xs leading-relaxed content-rich"
                          style={{ color: 'var(--muted-foreground)', lineHeight: '1.75' }}
                          dangerouslySetInnerHTML={{ __html: item.desc }}
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ TEAM SECTION */}
      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="mb-16 text-center max-w-xl mx-auto">
            <SectionLabel>{pageData?.content_json?.team?.label || 'Our Leadership'}</SectionLabel>
            <h2
              className="font-display text-3xl md:text-4xl font-bold mb-4"
              style={{ color: 'var(--foreground)' }}
            >
              {pageData?.content_json?.team?.h2 || 'Meet the Team'}
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
              {pageData?.content_json?.team?.intro?.startsWith('<') ? (
                <span dangerouslySetInnerHTML={{ __html: pageData.content_json.team.intro }} />
              ) : (
                pageData?.content_json?.team?.intro ||
                'A collaborative, cross-border team combining business strategy, technical architecture, and interactive design.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(pageData?.content_json?.team?.members &&
            Array.isArray(pageData.content_json.team.members) &&
            pageData.content_json.team.members.length > 0
              ? pageData.content_json.team.members
              : TEAM
            ).map((member: any, i: number) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.08, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <TiltCard
                  className="relative rounded-2xl group overflow-hidden"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    backdropFilter: 'blur(14px)',
                  }}
                >
                  <div
                    className="aspect-square w-full overflow-hidden relative"
                    style={{ borderBottom: '1px solid var(--border)' }}
                  >
                    <img
                      src={member.img || member.avatar}
                      alt={member.name}
                      width="400"
                      height="400"
                      loading="lazy"
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06080F]/90 via-transparent to-transparent opacity-60" />
                  </div>
                  <div className="p-5">
                    <h3
                      className="font-display text-lg font-bold mb-1"
                      style={{ color: 'var(--foreground)' }}
                    >
                      {member.name}
                    </h3>
                    <p
                      className="font-mono-z text-[0.62rem] uppercase tracking-wider mb-4"
                      style={{ color: '#2776ea' }}
                    >
                      {member.role}
                    </p>
                    <div
                      className="text-xs leading-relaxed content-rich"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      {member.bio?.startsWith('<') ? (
                        <span dangerouslySetInnerHTML={{ __html: member.bio }} />
                      ) : (
                        member.bio || TEAM[i]?.bio || ''
                      )}
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ GLOBAL OFFICES SECTION */}
      <section
        className="py-24 md:py-32 relative overflow-hidden"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 15% 50%, rgba(39,118,234,0.06) 0%, transparent 60%)',
          }}
        />
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-12 items-center">
            <div className="lg:col-span-1">
              <SectionLabel>
                {pageData?.content_json?.offices?.label || 'Global Operations'}
              </SectionLabel>
              <h2
                className="font-display text-3xl md:text-4xl font-bold mb-4"
                style={{ color: 'var(--foreground)' }}
              >
                {pageData?.content_json?.offices?.h2 || 'Our Dual Hubs'}
              </h2>
              <p
                className="text-sm leading-relaxed mb-6"
                style={{ color: 'var(--muted-foreground)' }}
              >
                {pageData?.content_json?.offices?.desc?.startsWith('<') ? (
                  <span dangerouslySetInnerHTML={{ __html: pageData.content_json.offices.desc }} />
                ) : (
                  pageData?.content_json?.offices?.desc ||
                  'By establishing offices in both South Asia and Europe, Zaynco ensures 18 hours of daily operational coverage and robust compliance with EU regulations.'
                )}
              </p>
              <div className="space-y-4">
                {(
                  pageData?.content_json?.offices?.points || [
                    'Continuous 18h client support coverage',
                    'Fully GDPR compliant data architectures',
                  ]
                ).map((pt: any, idx: number) => {
                  const IconComponent = idx === 0 ? Clock : Shield;
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3 text-sm"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      <IconComponent size={16} style={{ color: '#00E8FF' }} />
                      <span>{typeof pt === 'object' && pt !== null ? pt.text : pt}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-2 grid md:grid-cols-2 gap-6">
              {(pageData?.content_json?.offices?.items || OFFICES).map((office: any) => (
                <TiltCard
                  key={office.city}
                  className="rounded-2xl p-6 relative overflow-hidden transition-all duration-300"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    backdropFilter: 'blur(14px)',
                  }}
                >
                  <div
                    className="absolute inset-0 opacity-5 pointer-events-none"
                    style={{
                      background: `radial-gradient(circle at 100% 0%, ${office.accent} 0%, transparent 70%)`,
                    }}
                  />
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin size={16} style={{ color: office.accent }} />
                    <h3
                      className="font-display text-xl font-bold"
                      style={{ color: 'var(--foreground)' }}
                    >
                      {office.city}
                    </h3>
                  </div>
                  <div
                    className="font-mono-z text-[0.62rem] uppercase tracking-wider mb-4"
                    style={{ color: office.accent }}
                  >
                    {office.type}
                  </div>
                  <div
                    className="space-y-3.5 pt-4 text-xs"
                    style={{ borderTop: '1px solid var(--border)' }}
                  >
                    <div style={{ color: 'var(--muted-foreground)' }}>
                      <span className="font-bold text-[var(--foreground)] block mb-1">Address</span>
                      {office.address}
                    </div>
                    <div style={{ color: 'var(--muted-foreground)' }}>
                      <span className="font-bold text-[var(--foreground)] block mb-1">
                        Hours / Timezone
                      </span>
                      {office.timezone}
                    </div>
                    <div
                      className="flex items-center gap-2 text-xs"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      <Mail size={12} style={{ color: office.accent }} />
                      <a
                        href={`mailto:${office.email}`}
                        className="hover:text-primary transition-colors"
                      >
                        {office.email}
                      </a>
                    </div>
                  </div>
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 hover:opacity-100 transition-opacity pointer-events-none"
                    style={{ boxShadow: `inset 0 0 0 1px ${office.accent}30` }}
                  />
                </TiltCard>
              ))}
            </div>
          </div>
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

      {/* ═══ CTA SECTION */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(145deg,var(--border) 0%,rgba(0,232,255,0.03) 100%)',
            borderTop: '1px solid var(--border)',
            borderBottom: '1px solid var(--border)',
          }}
        />
        <div className="relative max-w-4xl mx-auto px-5 lg:px-8 text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <SectionLabel>{pageData?.content_json?.cta?.label || 'Work With Us'}</SectionLabel>
            <h2
              className="font-display text-4xl md:text-5xl font-bold mb-6"
              style={{ color: 'var(--foreground)', lineHeight: 1.15 }}
            >
              {pageData?.content_json?.cta?.h2_lines ? (
                <>
                  {pageData.content_json.cta.h2_lines.map((line: string, i: number) => (
                    <span key={i}>
                      {i > 0 && ' '}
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
                  ))}
                </>
              ) : (
                <>
                  {"Let's Build"}{' '}
                  <span
                    style={{
                      background: 'linear-gradient(135deg,#2776ea 0%,#00E8FF 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  >
                    Something Great
                  </span>{' '}
                  Together
                </>
              )}
            </h2>
            <p
              className="text-sm leading-relaxed mb-10 max-w-lg mx-auto"
              style={{ color: 'var(--muted-foreground)', lineHeight: '1.75' }}
            >
              {pageData?.content_json?.cta?.desc ||
                'Whether you need to outsource an entire engineering stack, design an interactive interface, or scale your reach, we have the team to make it happen.'}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              {pageData?.content_json?.cta?.buttons ? (
                pageData.content_json.cta.buttons.map((btn: any, idx: number) => (
                  <Link
                    key={idx}
                    to={btn.url}
                    className={`inline-flex items-center gap-2.5 px-9 py-4 rounded-full font-display font-bold text-sm transition-all duration-300 hover:gap-3.5 ${
                      idx === 0 ? 'hover:shadow-2xl' : 'hover:bg-muted'
                    }`}
                    style={
                      idx === 0
                        ? {
                            background: 'linear-gradient(135deg,#2776ea 0%,#00317a 100%)',
                            color: '#fff',
                            boxShadow: '0 10px 40px rgba(39,118,234,0.45)',
                          }
                        : { border: '1px solid var(--border)', color: 'var(--foreground)' }
                    }
                  >
                    {idx === 1 && <FileText size={15} />} {btn.label} <ArrowRight size={15} />
                  </Link>
                ))
              ) : (
                <>
                  <Link
                    to="/#contact"
                    className="inline-flex items-center gap-2.5 px-9 py-4 rounded-full font-display font-bold text-sm transition-all duration-300 hover:gap-3.5 hover:shadow-2xl"
                    style={{
                      background: 'linear-gradient(135deg,#2776ea 0%,#00317a 100%)',
                      color: '#fff',
                      boxShadow: '0 10px 40px rgba(39,118,234,0.45)',
                    }}
                  >
                    Start a Project <ArrowRight size={15} />
                  </Link>
                  <Link
                    to="/profile"
                    className="inline-flex items-center gap-2.5 px-9 py-4 rounded-full font-display font-bold text-sm transition-all duration-300 hover:bg-muted"
                    style={{ border: '1px solid var(--border)', color: 'var(--foreground)' }}
                  >
                    <FileText size={15} /> Our Company Profile
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
