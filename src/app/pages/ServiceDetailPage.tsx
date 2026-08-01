import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  HelpCircle,
  Briefcase,
  Award,
  Info,
} from 'lucide-react';
import {
  SERVICES,
  ServiceSlug,
  TiltCard,
  FeatureCheck,
  SectionLabel,
  SEO,
  getSoothingColor,
} from '../_shared';
import { getTechLogo } from './techLogos';

interface FAQ {
  question: string;
  answer: string;
}

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [dbService, setDbService] = useState<any>(null);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const [loadingDb, setLoadingDb] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>('dark');
  const [techItems, setTechItems] = useState<any[]>([]);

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
    fetch('/api/tech-stack')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTechItems(data);
      })
      .catch(console.error);

    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : {}))
      .then((data) => setSiteSettings(data))
      .catch(console.error);
  }, []);

  // Try to fetch DB service for FAQs and dynamic data
  useEffect(() => {
    if (!slug) return;
    fetch(`/api/services/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setDbService(data);
        setLoadingDb(false);
      })
      .catch(() => setLoadingDb(false));
  }, [slug]);

  const staticService = SERVICES.find((s) => s.slug === slug);
  if (!staticService) return <Navigate to="/services" replace />;

  const service = staticService;
  const isSpecialist = ['iot-solutions', 'dpp', 'offshore-staff-augmentation', 'staff-augmentation'].includes(service.slug);
  const Icon = service.icon;
  const related = service.relatedSlugs
    .map((rs) => SERVICES.find((s) => s.slug === rs))
    .filter(Boolean) as typeof SERVICES;

  const parseJsonArray = (val: any): any[] | null => {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    return null;
  };

  // FAQs: from DB (up to 5), or empty
  const dbFaqs = parseJsonArray(dbService?.faqs_json);
  const faqs: FAQ[] = dbFaqs ? dbFaqs.slice(0, 5) : [];

  // Merge DB outcomes into display
  const outcomes = parseJsonArray(dbService?.outcomes_json) || service.outcomes;
  const features = parseJsonArray(dbService?.features_json) || service.features;
  const rawTech = parseJsonArray(dbService?.technologies_json) || service.technologies;
  const technologies = (rawTech || []).map((t: any) => {
    const name = typeof t === 'string' ? t : t?.name || '';
    let logo = typeof t === 'string' ? null : t?.logo || null;

    if (!logo && techItems.length > 0) {
      const match = techItems.find(
        (item) => item.name.toLowerCase().trim() === name.toLowerCase().trim(),
      );
      if (match && match.logo) {
        logo = match.logo;
      }
    }
    return { name, logo };
  });
  const process = parseJsonArray(dbService?.process_json) || service.process;
  const accent = dbService?.accent || service.accent;

  // FAQ schema for SEO
  const faqSchema =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        }
      : null;

  return (
    <>
      <SEO
        title={dbService?.seo_title || `${service.title} - Services`}
        description={dbService?.seo_desc || service.shortDesc}
        schema={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              '@id': `https://zaynco.com/services/${service.slug}/#breadcrumb`,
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
                  name: service.title,
                  item: `https://zaynco.com/services/${service.slug}`,
                },
              ],
            },
            {
              '@type': 'Service',
              name: service.title,
              description: service.shortDesc,
              provider: {
                '@type': 'Organization',
                name: 'Zaynco',
                url: 'https://zaynco.com',
              },
            },
            ...(faqSchema ? [faqSchema] : []),
          ],
        }}
        canonicalUrl={dbService?.canonical_url}
        ogTitle={dbService?.og_title}
      />

      {/* ── Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={dbService?.hero_img || service.heroImg}
            alt=""
            width="1280"
            height="720"
            loading="eager"
            className="w-full h-full object-cover"
            style={{ opacity: 0.18 }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, var(--navbar-bg) 0%, var(--input-bg) 60%, var(--background) 100%)',
            }}
          />
        </div>

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(39,118,234,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(39,118,234,0.05) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 60% 40%, ${accent}18 0%, transparent 55%)`,
            filter: 'blur(40px)',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-5 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-10"
          >
            <Link
              to="/services"
              className="inline-flex items-center gap-2 font-mono-z text-[0.65rem] uppercase tracking-[0.18em] transition-colors hover:text-primary"
              style={{ color: 'var(--muted-foreground)' }}
            >
              <ArrowLeft size={12} aria-hidden="true" /> Services
            </Link>
            <span
              className="mx-2 font-mono-z text-[0.65rem]"
              style={{ color: '#3A4464' }}
              aria-hidden="true"
            >
              /
            </span>
            <span
              className="font-mono-z text-[0.65rem] uppercase tracking-[0.18em]"
              style={{ color: getSoothingColor(accent, resolvedTheme === 'dark') }}
            >
              {service.title}
            </span>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
                style={{ background: `${accent}18`, border: `1px solid ${accent}45` }}
              >
                <Icon size={28} style={{ color: accent }} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
              >
                <div
                  className="font-mono-z text-[0.65rem] uppercase tracking-[0.22em] mb-3"
                  style={{ color: getSoothingColor(accent, resolvedTheme === 'dark') }}
                >
                  Zaynco Services
                </div>
              </motion.div>

              <div className="overflow-hidden mb-3">
                <motion.h1
                  initial={{ y: 80, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display font-bold"
                  style={{
                    fontSize: 'clamp(2.6rem, 5.5vw, 4.5rem)',
                    color: 'var(--foreground)',
                    lineHeight: 1.05,
                  }}
                >
                  {dbService?.title || service.title}
                </motion.h1>
              </div>
              <div className="overflow-hidden mb-6">
                <motion.p
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-xl font-medium"
                  style={{ color: getSoothingColor(accent, resolvedTheme === 'dark') }}
                >
                  {dbService?.tagline || service.tagline}
                </motion.p>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.42 }}
                className="text-[0.95rem] leading-relaxed max-w-lg"
                style={{ color: 'var(--muted-foreground)', lineHeight: '1.78' }}
              >
                {dbService?.short_desc || service.shortDesc}
              </motion.p>
            </div>

            {/* Right: outcome stats */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-4"
            >
              {outcomes.map((o: string, i: number) => (
                <div
                  key={i}
                  className="rounded-xl px-5 py-4 flex items-center gap-4"
                  style={{
                    background: 'var(--card)',
                    border: `1px solid ${accent}25`,
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: accent, boxShadow: `0 0 8px ${accent}` }}
                  />
                  <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                    {o}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Main content */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-20">
        <div className="grid md:grid-cols-3 gap-10">
          {/* Left column: features + process + tech + FAQ */}
          <div className="md:col-span-2 space-y-16">
            {/* Features */}
            <motion.section
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65 }}
            >
              <SectionLabel>What&apos;s Included</SectionLabel>
              <h2
                className="font-display text-3xl font-bold mb-8"
                style={{ color: 'var(--foreground)' }}
              >
                Service Capabilities
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {features.map((f: string) => (
                  <FeatureCheck key={f} text={f} accent={accent} />
                ))}
              </div>
            </motion.section>

            {/* Process */}
            <motion.section
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65 }}
            >
              <SectionLabel>How It Works</SectionLabel>
              <h2
                className="font-display text-3xl font-bold mb-8"
                style={{ color: 'var(--foreground)' }}
              >
                Our {service.title} Process
              </h2>
              <div className="space-y-0">
                {process.map((step: { title: string; desc: string }, i: number) => (
                  <div key={i} className="relative flex gap-6 items-start">
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center font-mono-z text-xs font-bold"
                        style={{
                          border: `1px solid ${accent}50`,
                          background: `${accent}10`,
                          color: getSoothingColor(accent, resolvedTheme === 'dark'),
                        }}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </div>
                      {i < process.length - 1 && (
                        <div
                          className="w-px flex-1 mt-2 min-h-[40px]"
                          style={{
                            background: `linear-gradient(to bottom, ${accent}40, ${accent}05)`,
                          }}
                        />
                      )}
                    </div>
                    <div className="pb-10">
                      <h3
                        className="font-display text-lg font-bold mb-1.5"
                        style={{ color: 'var(--foreground)' }}
                      >
                        {step.title}
                      </h3>
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: 'var(--muted-foreground)', lineHeight: '1.75' }}
                      >
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>

            {/* Tech stack */}
            <motion.section
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65 }}
            >
              <SectionLabel>Technology Stack</SectionLabel>
              <h2
                className="font-display text-3xl font-bold mb-8"
                style={{ color: 'var(--foreground)' }}
              >
                Tools We Use
              </h2>
              <div className="flex flex-wrap gap-3">
                {technologies.map((tech: any) => (
                  <TiltCard
                    key={tech.name}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono-z text-xs uppercase tracking-wider cursor-default"
                    style={{
                      background: 'var(--card)',
                      border: `1px solid ${accent}28`,
                      color: 'var(--foreground)',
                    }}
                  >
                    {tech.logo ? (
                      <img
                        src={tech.logo}
                        alt=""
                        className="w-5 h-5 object-contain"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      getTechLogo(tech.name, accent)
                    )}
                    <span>{tech.name}</span>
                  </TiltCard>
                ))}
              </div>
            </motion.section>

            {/* ── FAQ Section */}
            {faqs.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.65 }}
              >
                <SectionLabel>FAQ</SectionLabel>
                <h2
                  className="font-display text-3xl font-bold mb-8"
                  style={{ color: 'var(--foreground)' }}
                >
                  Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                  {faqs.map((faq, i) => {
                    const isOpen = openFaq === i;
                    return (
                      <div
                        key={i}
                        className="rounded-2xl overflow-hidden transition-all duration-300"
                        style={{
                          background: isOpen ? `${accent}08` : 'var(--card)',
                          border: `1px solid ${isOpen ? `${accent}40` : 'var(--border)'}`,
                        }}
                      >
                        <button
                          onClick={() => setOpenFaq(isOpen ? null : i)}
                          className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                        >
                          <span className="flex items-center gap-3 flex-1 min-w-0">
                            <HelpCircle
                              size={16}
                              className="flex-shrink-0"
                              style={{ color: getSoothingColor(accent, resolvedTheme === 'dark') }}
                            />
                            <span
                              className="font-display font-semibold text-sm leading-snug"
                              style={{ color: 'var(--foreground)' }}
                            >
                              {faq.question}
                            </span>
                          </span>
                          <ChevronDown
                            size={16}
                            className="flex-shrink-0 transition-transform duration-300"
                            style={{
                              color: getSoothingColor(accent, resolvedTheme === 'dark'),
                              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                            }}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              key="answer"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                              style={{ overflow: 'hidden' }}
                            >
                              <div className="px-6 pb-5 pl-[52px]">
                                <p
                                  className="text-sm leading-relaxed"
                                  style={{ color: 'var(--muted-foreground)', lineHeight: '1.8' }}
                                >
                                  {faq.answer}
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            )}
          </div>

          {/* Right column: sticky CTA card & side panel blocks */}
          <div>
            <div className="md:sticky md:top-28 space-y-6">
              {/* ── Block 1: Ready to Get Started? */}
              <TiltCard
                className="rounded-2xl p-7"
                style={{
                  background: 'var(--card)',
                  border: `1px solid ${accent}30`,
                  backdropFilter: 'blur(14px)',
                }}
              >
                <div
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                  style={{
                    background: `radial-gradient(ellipse at 50% 0%, ${accent}10 0%, transparent 60%)`,
                  }}
                />
                <div className="relative">
                  <div
                    className="font-mono-z text-[0.68rem] font-bold uppercase tracking-[0.22em] mb-3"
                    style={{ color: getSoothingColor(accent, resolvedTheme === 'dark') }}
                  >
                    {siteSettings?.service_side_cta_label || 'READY TO GET STARTED?'}
                  </div>
                  {(dbService?.side_cta_title || siteSettings?.service_side_cta_title) && (
                    <h3
                      className="font-display text-xl font-bold mb-3"
                      style={{ color: 'var(--foreground)' }}
                    >
                      {dbService?.side_cta_title || siteSettings?.service_side_cta_title}
                    </h3>
                  )}
                  <p
                    className="text-sm leading-relaxed mb-6"
                    style={{ color: 'var(--muted-foreground)' }}
                  >
                    {dbService?.side_cta_desc ||
                      siteSettings?.service_side_cta_desc ||
                      "Tell us what you're working on — no obligation, no sales pressure, just a real answer from a real person."}
                  </p>
                  {isSpecialist ? (
                    <a
                      href="mailto:hello@zaynco.com"
                      className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-display font-semibold text-sm transition-all duration-300 hover:gap-3 mb-3"
                      style={{
                        background: `linear-gradient(135deg, ${accent}, ${accent}bb)`,
                        color: '#fff',
                        boxShadow: `0 8px 28px ${accent}40`,
                      }}
                    >
                      Contact Us <ArrowRight size={15} />
                    </a>
                  ) : (
                    <Link
                      to={siteSettings?.service_side_cta_url || '/brief'}
                      className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-display font-semibold text-sm transition-all duration-300 hover:gap-3 mb-3"
                      style={{
                        background: `linear-gradient(135deg, ${accent}, ${accent}bb)`,
                        color: '#fff',
                        boxShadow: `0 8px 28px ${accent}40`,
                      }}
                    >
                      {siteSettings?.service_side_cta_btn || 'Get Started'} <ArrowRight size={15} />
                    </Link>
                  )}
                  <a
                    href={`tel:${(siteSettings?.service_side_cta_phone || '+880 1701-754390').replace(/\s+/g, '')}`}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-mono-z text-[0.68rem] uppercase tracking-wider transition-all hover:bg-muted"
                    style={{
                      border: '1px solid rgba(39,118,234,0.25)',
                      color: 'var(--muted-foreground)',
                    }}
                  >
                    {siteSettings?.service_side_cta_phone || '+880 1701-754390'}
                  </a>
                </div>
              </TiltCard>

              {/* ── Block 2: Quick facts */}
              <div
                className="rounded-2xl p-6"
                style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
              >
                <div
                  className="font-mono-z text-[0.6rem] uppercase tracking-[0.22em] mb-5"
                  style={{ color: getSoothingColor(accent, resolvedTheme === 'dark') }}
                >
                  {siteSettings?.service_side_facts_title || 'QUICK FACTS'}
                </div>
                <div className="space-y-4">
                  {(
                    (dbService?.side_facts_json && parseJsonArray(dbService.side_facts_json)) ||
                    (siteSettings?.service_side_facts_json &&
                      parseJsonArray(siteSettings.service_side_facts_json)) || [
                      { label: 'EXPERIENCE', value: '8+ years' },
                      { label: 'PROJECTS', value: '120+ delivered' },
                      { label: 'SUPPORT', value: 'Post-launch included' },
                      { label: 'OFFICE', value: 'Dhaka · Vilnius' },
                    ]
                  ).map((f: any) => (
                    <div key={f.label} className="flex items-center justify-between">
                      <span
                        className="font-mono-z text-[0.62rem] uppercase tracking-wider"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        {f.label}
                      </span>
                      <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                        {f.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Block 3: Our Works, About Us, Our Credentials */}
              <div
                className="rounded-2xl p-6"
                style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
              >
                <div
                  className="font-mono-z text-[0.6rem] uppercase tracking-[0.22em] mb-4"
                  style={{ color: getSoothingColor(accent, resolvedTheme === 'dark') }}
                >
                  {siteSettings?.service_side_links_title || 'EXPLORE & CREDENTIALS'}
                </div>
                <div className="space-y-3">
                  {(
                    (dbService?.side_links_json && parseJsonArray(dbService.side_links_json)) ||
                    (siteSettings?.service_side_links_json &&
                      parseJsonArray(siteSettings.service_side_links_json)) || [
                      { label: 'Our Works', url: '/works', icon: 'works' },
                      { label: 'About Us', url: '/about', icon: 'about' },
                      { label: 'Our Credentials', url: '/profile', icon: 'profile' },
                    ]
                  ).map((linkItem: any, idx: number) => {
                    const getIcon = (ic?: string, url?: string) => {
                      if (ic === 'about' || url?.includes('/about')) return <Info size={15} />;
                      if (ic === 'profile' || url?.includes('/profile')) return <Award size={15} />;
                      return <Briefcase size={15} />;
                    };
                    return (
                      <Link
                        key={idx}
                        to={linkItem.url}
                        className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl font-display font-semibold text-xs transition-all duration-300 group hover:border-primary"
                        style={{
                          background: 'rgba(255,255,255,0.03)',
                          border: '1px solid var(--border)',
                          color: 'var(--foreground)',
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            style={{ color: getSoothingColor(accent, resolvedTheme === 'dark') }}
                          >
                            {getIcon(linkItem.icon, linkItem.url)}
                          </span>
                          <span>{linkItem.label}</span>
                        </div>
                        <ArrowRight
                          size={14}
                          className="transition-transform duration-300 group-hover:translate-x-1"
                          style={{ color: getSoothingColor(accent, resolvedTheme === 'dark') }}
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Related services */}
        {related.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="mt-24 pt-16"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            <SectionLabel>Explore More</SectionLabel>
            <h2
              className="font-display text-3xl font-bold mb-10"
              style={{ color: 'var(--foreground)' }}
            >
              Related Services
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((s) => {
                const RIcon = s.icon;
                return (
                  <Link key={s.slug} to={`/services/${s.slug}`} className="block group">
                    <div
                      className="rounded-xl p-5 transition-all duration-300 group-hover:-translate-y-1"
                      style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
                    >
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
                        style={{ background: `${s.accent}18`, border: `1px solid ${s.accent}35` }}
                      >
                        <RIcon size={17} style={{ color: s.accent }} />
                      </div>
                      <div
                        className="font-display text-base font-bold mb-1 group-hover:text-primary transition-colors"
                        style={{ color: 'var(--foreground)' }}
                      >
                        {s.title}
                      </div>
                      <div
                        className="flex items-center gap-1 font-mono-z text-[0.6rem] uppercase tracking-widest"
                        style={{ color: getSoothingColor(s.accent, resolvedTheme === 'dark') }}
                      >
                        View service <ChevronRight size={11} />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      {/* ── Bottom CTA band */}
      <div
        className="py-16 relative overflow-hidden"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(135deg, ${accent}12 0%, rgba(0,232,255,0.04) 100%)`,
          }}
        />
        <div className="relative max-w-7xl mx-auto px-5 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3
              className="font-display text-2xl font-bold mb-1"
              style={{ color: 'var(--foreground)' }}
            >
              Ready to get started with {service.title}?
            </h3>
            <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
              {"We'll"} respond within one business day.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="mailto:hello@zaynco.com"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-display font-semibold text-sm transition-all hover:gap-3"
              style={{
                background: 'linear-gradient(135deg,#2776ea,#00317a)',
                color: '#fff',
                boxShadow: '0 8px 30px rgba(39,118,234,0.4)',
              }}
            >
              Get a Quote <ArrowRight size={15} />
            </a>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-display font-semibold text-sm transition-all hover:bg-muted"
              style={{ border: '1px solid rgba(39,118,234,0.3)', color: 'var(--foreground)' }}
            >
              All Services
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
