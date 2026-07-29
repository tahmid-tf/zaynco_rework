import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ArrowRight, ChevronRight, Globe2, TrendingUp } from 'lucide-react';
import { SERVICES, TiltCard, SectionLabel, PageHero, SEO, getSoothingColor } from '../_shared';
import { getTechLogo } from './techLogos';

const ALL_LABEL = 'All';
const CATEGORIES = [ALL_LABEL, 'Development', 'Marketing', 'Design', 'Technology'];

const SERVICE_CATS: Record<string, string> = {
  'web-development': 'Development',
  'mobile-apps': 'Development',
  'digital-marketing': 'Marketing',
  'ux-design': 'Design',
  'iot-solutions': 'Technology',
  branding: 'Design',
  dpp: 'Technology',
  'staff-augmentation': 'Development',
};

export function ServicesPage() {
  const [active, setActive] = useState(ALL_LABEL);
  const [pageData, setPageData] = useState<any>(null);
  const [backendCats, setBackendCats] = useState<any[]>([]);
  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>('dark');
  const [dbServices, setDbServices] = useState<any[]>([]);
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
    fetch('/api/categories/public/services')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setBackendCats(data);
      })
      .catch(console.error);
    fetch('/api/pages/services')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch((err) => console.error('Failed to fetch services page data:', err));
    fetch('/api/services')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setDbServices(data);
      })
      .catch(console.error);
    fetch('/api/tech-stack')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTechItems(data);
      })
      .catch(console.error);
  }, []);

  const servicesToRender = (dbServices.length > 0 ? dbServices : SERVICES).map((s) => {
    const staticSvc = SERVICES.find((item) => item.slug === s.slug);

    let parsedFeatures = staticSvc ? staticSvc.features : [];
    if (s.features_json) {
      if (Array.isArray(s.features_json)) {
        parsedFeatures = s.features_json;
      } else if (typeof s.features_json === 'string') {
        try {
          const parsed = JSON.parse(s.features_json);
          if (Array.isArray(parsed)) parsedFeatures = parsed;
        } catch {}
      }
    }

    let parsedTech: any[] = staticSvc ? staticSvc.technologies : [];
    if (s.technologies_json) {
      if (Array.isArray(s.technologies_json)) {
        parsedTech = s.technologies_json;
      } else if (typeof s.technologies_json === 'string') {
        try {
          const parsed = JSON.parse(s.technologies_json);
          if (Array.isArray(parsed)) parsedTech = parsed;
        } catch {}
      }
    }

    const normalizedTech = parsedTech.map((t: any) => {
      const name = typeof t === 'string' ? t : t?.name || '';
      let logo = typeof t === 'string' ? null : t?.logo || null;

      // Lookup in global techItems from /api/tech-stack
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

    return {
      ...s,
      title: s.title,
      tagline: s.tagline,
      shortDesc: s.shortDesc || s.short_desc,
      accent: s.accent,
      features: parsedFeatures,
      technologies: normalizedTech,
      icon: staticSvc ? staticSvc.icon : Globe2,
    };
  });

  const displayedCats =
    backendCats.length > 0
      ? [
          ALL_LABEL,
          ...backendCats
            .filter((bc) =>
              servicesToRender.some((item) => {
                const mappedCat =
                  SERVICE_CATS[item.slug] || (item as any).category || 'Development';
                return mappedCat === bc.name || mappedCat === bc.slug;
              }),
            )
            .map((bc) => bc.name),
        ]
      : CATEGORIES.filter(
          (cat) =>
            cat === ALL_LABEL ||
            servicesToRender.some((item) => {
              const mappedCat = SERVICE_CATS[item.slug] || (item as any).category || 'Development';
              return mappedCat === cat;
            }),
        );

  const filtered =
    active === ALL_LABEL
      ? servicesToRender
      : servicesToRender.filter((s) => {
          const mappedCat = SERVICE_CATS[s.slug] || (s as any).category || 'Development';
          return mappedCat === active;
        });

  const servicesSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Zaynco Services',
    description:
      'Explore our core software engineering, system architecture, UX/UI, and marketing disciplines.',
    itemListElement: servicesToRender.map((s, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Service',
        name: s.title,
        description: s.shortDesc,
        url: `https://zaynco.com/services/${s.slug}`,
      },
    })),
  };

  return (
    <>
      <SEO
        title={pageData?.seo_title || 'Our Services'}
        description={
          pageData?.seo_desc ||
          'We offer eight integrated software engineering and design disciplines: web development, mobile apps, digital marketing, UX design, IoT systems, branding, and staff augmentation.'
        }
        schema={servicesSchema}
        canonicalUrl={pageData?.canonical_url}
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />

      {/* Background glow spots */}
      <div className="absolute top-[10%] left-[-15%] w-[60vw] h-[60vw] ambient-glow-1 pointer-events-none z-0" />
      <div className="absolute top-[50%] right-[-15%] w-[50vw] h-[50vw] ambient-glow-2 pointer-events-none z-0" />

      <PageHero
        label={pageData?.content_json?.hero?.label || 'Our Services'}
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
              {'Everything You Need to'}
              <br />
              <span
                style={{
                  background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Build, Launch & Scale
              </span>
            </>
          )
        }
        subtitle={
          pageData?.content_json?.hero?.subtitle ||
          'Eight specialist disciplines, working as one integrated team to turn ideas into high-performing digital products and measurable business growth.'
        }
      />

      {/* ── Filter tabs */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 mb-12">
        <div className="flex flex-wrap gap-2">
          {displayedCats.map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className="px-5 py-2 rounded-full font-mono-z text-[0.65rem] uppercase tracking-[0.15em] transition-all duration-200"
              style={{
                background: active === cat ? '#2776ea' : 'var(--card)',
                color: active === cat ? '#fff' : 'var(--muted-foreground)',
                border: `1px solid ${active === cat ? '#2776ea' : 'var(--border)'}`,
                boxShadow: active === cat ? '0 0 20px rgba(39,118,234,0.25)' : 'none',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pb-24">
        {active === ALL_LABEL ? (
          <div className="space-y-16">
            {/* Digital Studio Flagship */}
            <div>
              <div className="mb-8 border-b pb-4 border-dashed border-[var(--border)]">
                <h3 className="font-display text-lg font-bold text-primary flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
                  Digital Studio Solutions
                </h3>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                  Our flagship engineering and design capabilities to build, brand, and scale your
                  product.
                </p>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filtered
                  .filter((s) =>
                    [
                      'web-development',
                      'mobile-apps',
                      'digital-marketing',
                      'ux-design',
                      'branding',
                    ].includes(s.slug),
                  )
                  .map((s, i) => {
                    const Icon = s.icon;
                    return (
                      <motion.li
                        key={s.slug}
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Link to={`/services/${s.slug}`} className="block h-full">
                          <TiltCard
                            className="relative rounded-2xl p-8 group overflow-hidden h-full transition-all duration-300 flex flex-col justify-between"
                            style={{
                              background: 'var(--card)',
                              border: '1px solid var(--border)',
                              backdropFilter: 'blur(14px)',
                            }}
                          >
                            <div
                              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                              style={{
                                background: `radial-gradient(ellipse at 0% 0%, ${s.accent}12 0%, transparent 60%)`,
                              }}
                            />
                            <div className="flex-1 flex flex-col">
                              <div className="relative flex items-start justify-between mb-6">
                                <div
                                  className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110"
                                  style={{
                                    background: `radial-gradient(circle at 30% 30%, ${s.accent}30, ${s.accent}10)`,
                                    border: `1px solid ${s.accent}45`,
                                    boxShadow: `0 8px 20px -6px ${s.accent}30`,
                                  }}
                                >
                                  <Icon size={22} style={{ color: s.accent }} aria-hidden="true" />
                                </div>
                                <span
                                  className="font-mono-z text-[0.65rem] uppercase tracking-wider px-3 py-1 rounded-full font-semibold"
                                  style={{
                                    background: `${s.accent}15`,
                                    color: getSoothingColor(s.accent, resolvedTheme === 'dark'),
                                    border: `1px solid ${s.accent}30`,
                                  }}
                                >
                                  {(s as any).category || SERVICE_CATS[s.slug] || 'Engineering'}
                                </span>
                              </div>
                              <h2
                                className="relative font-display text-2xl font-bold mb-2 group-hover:text-primary transition-colors flex items-center justify-between"
                                style={{ color: 'var(--foreground)' }}
                              >
                                <span>{s.title}</span>
                                <ChevronRight size={18} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" style={{ color: s.accent }} />
                              </h2>
                              <p
                                className="relative font-mono-z text-[0.7rem] uppercase tracking-wider mb-5"
                                style={{
                                  color: getSoothingColor(s.accent, resolvedTheme === 'dark'),
                                }}
                              >
                                {s.tagline}
                              </p>

                              {/* 4 Value Pillars */}
                              <div className="relative space-y-3 pt-3 border-t border-white/10 text-xs mb-6">
                                <div>
                                  <div className="font-semibold text-[0.68rem] uppercase tracking-wider mb-0.5 opacity-80" style={{ color: 'var(--foreground)' }}>
                                    What It Is
                                  </div>
                                  <p className="leading-relaxed text-[0.82rem]" style={{ color: 'var(--muted-foreground)' }}>
                                    {(s as any).whatIsIt || s.shortDesc}
                                  </p>
                                </div>
                                <div>
                                  <div className="font-semibold text-[0.68rem] uppercase tracking-wider mb-0.5 opacity-80" style={{ color: 'var(--foreground)' }}>
                                    Who Needs It
                                  </div>
                                  <p className="leading-relaxed text-[0.82rem]" style={{ color: 'var(--muted-foreground)' }}>
                                    {(s as any).whoNeedsIt || 'Enterprise teams & growing platforms'}
                                  </p>
                                </div>
                                <div>
                                  <div className="font-semibold text-[0.68rem] uppercase tracking-wider mb-0.5 opacity-80" style={{ color: 'var(--foreground)' }}>
                                    Why Choose Zaynco
                                  </div>
                                  <p className="leading-relaxed text-[0.82rem]" style={{ color: 'var(--muted-foreground)' }}>
                                    {(s as any).whyChooseUs || 'Vilnius & Dhaka engineering hubs, 99.99% uptime, zero tech debt.'}
                                  </p>
                                </div>
                              </div>

                              {/* Expected Outcome Badge */}
                              {(s as any).expectedOutcome && (
                                <div
                                  className="relative p-3 rounded-2xl flex items-center gap-3 mb-6"
                                  style={{ background: `${s.accent}0d`, border: `1px solid ${s.accent}25` }}
                                >
                                  <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${s.accent}20` }}>
                                    <TrendingUp size={14} style={{ color: s.accent }} />
                                  </div>
                                  <div>
                                    <div className="text-[0.62rem] uppercase tracking-wider font-bold" style={{ color: getSoothingColor(s.accent, resolvedTheme === 'dark') }}>
                                      Expected Outcome
                                    </div>
                                    <div className="text-xs font-semibold" style={{ color: 'var(--foreground)' }}>
                                      {(s as any).expectedOutcome}
                                    </div>
                                  </div>
                                </div>
                              )}

                              <div className="relative flex flex-wrap items-center gap-2 mb-6 mt-auto">
                                {s.technologies.slice(0, 5).map((tech: any) => (
                                  <div key={tech.name} className="zs-tech-badge" title={tech.name}>
                                    {tech.logo ? (
                                      <img
                                        src={tech.logo}
                                        alt={tech.name}
                                        onError={(e) => {
                                          (e.target as HTMLElement).style.display = 'none';
                                        }}
                                      />
                                    ) : (
                                      getTechLogo(tech.name, s.accent)
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div
                              className="relative flex items-center justify-between pt-5"
                              style={{ borderTop: '1px solid var(--border)' }}
                            >
                              <div
                                className="flex items-center gap-1.5 font-mono-z text-[0.65rem] uppercase tracking-widest transition-all duration-300 group-hover:gap-2.5"
                                style={{ color: s.accent }}
                              >
                                Explore {s.title} <ChevronRight size={13} aria-hidden="true" />
                              </div>
                            </div>
                            <div
                              className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                              style={{ boxShadow: 'inset 0 0 0 1px rgba(39,118,234,0.3)' }}
                            />
                          </TiltCard>
                        </Link>
                      </motion.li>
                    );
                  })}
              </ul>
            </div>

            {/* Specialist & Enablement */}
            <div>
              <div className="mb-8 border-b pb-4 border-dashed border-[var(--border)]">
                <h3 className="font-display text-lg font-bold text-teal-500 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse" />
                  Specialist & Enablement Technologies
                </h3>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                  Compliance and industrial engineering solutions to augment teams and operations.
                </p>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filtered
                  .filter(
                    (s) =>
                      ![
                        'web-development',
                        'mobile-apps',
                        'digital-marketing',
                        'ux-design',
                        'branding',
                      ].includes(s.slug),
                  )
                  .map((s, i) => {
                    const Icon = s.icon;
                    return (
                      <motion.li
                        key={s.slug}
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Link to={`/services/${s.slug}`} className="block h-full">
                          <TiltCard
                            className="relative rounded-2xl p-8 group overflow-hidden h-full transition-all duration-300 flex flex-col justify-between"
                            style={{
                              background: 'var(--card)',
                              border: '1px solid var(--border)',
                              backdropFilter: 'blur(14px)',
                            }}
                          >
                            <div
                              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                              style={{
                                background: `radial-gradient(ellipse at 0% 0%, ${s.accent}12 0%, transparent 60%)`,
                              }}
                            />
                            <div className="flex-1 flex flex-col">
                              <div className="relative flex items-start justify-between mb-6">
                                <div
                                  className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110"
                                  style={{
                                    background: `radial-gradient(circle at 30% 30%, ${s.accent}30, ${s.accent}10)`,
                                    border: `1px solid ${s.accent}45`,
                                    boxShadow: `0 8px 20px -6px ${s.accent}30`,
                                  }}
                                >
                                  <Icon size={22} style={{ color: s.accent }} aria-hidden="true" />
                                </div>
                                <span
                                  className="font-mono-z text-[0.65rem] uppercase tracking-wider px-3 py-1 rounded-full font-semibold"
                                  style={{
                                    background: `${s.accent}15`,
                                    color: getSoothingColor(s.accent, resolvedTheme === 'dark'),
                                    border: `1px solid ${s.accent}30`,
                                  }}
                                >
                                  {(s as any).category || SERVICE_CATS[s.slug] || 'Technology'}
                                </span>
                              </div>
                              <h2
                                className="relative font-display text-2xl font-bold mb-2 group-hover:text-primary transition-colors flex items-center justify-between"
                                style={{ color: 'var(--foreground)' }}
                              >
                                <span>{s.title}</span>
                                <ChevronRight size={18} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" style={{ color: s.accent }} />
                              </h2>
                              <p
                                className="relative font-mono-z text-[0.7rem] uppercase tracking-wider mb-5"
                                style={{
                                  color: getSoothingColor(s.accent, resolvedTheme === 'dark'),
                                }}
                              >
                                {s.tagline}
                              </p>

                              {/* 4 Value Pillars */}
                              <div className="relative space-y-3 pt-3 border-t border-white/10 text-xs mb-6">
                                <div>
                                  <div className="font-semibold text-[0.68rem] uppercase tracking-wider mb-0.5 opacity-80" style={{ color: 'var(--foreground)' }}>
                                    What It Is
                                  </div>
                                  <p className="leading-relaxed text-[0.82rem]" style={{ color: 'var(--muted-foreground)' }}>
                                    {(s as any).whatIsIt || s.shortDesc}
                                  </p>
                                </div>
                                <div>
                                  <div className="font-semibold text-[0.68rem] uppercase tracking-wider mb-0.5 opacity-80" style={{ color: 'var(--foreground)' }}>
                                    Who Needs It
                                  </div>
                                  <p className="leading-relaxed text-[0.82rem]" style={{ color: 'var(--muted-foreground)' }}>
                                    {(s as any).whoNeedsIt || 'Industrial operations & EU compliance leads'}
                                  </p>
                                </div>
                                <div>
                                  <div className="font-semibold text-[0.68rem] uppercase tracking-wider mb-0.5 opacity-80" style={{ color: 'var(--foreground)' }}>
                                    Why Choose Zaynco
                                  </div>
                                  <p className="leading-relaxed text-[0.82rem]" style={{ color: 'var(--muted-foreground)' }}>
                                    {(s as any).whyChooseUs || 'Turnkey hardware firmware & GS1 compliant software.'}
                                  </p>
                                </div>
                              </div>

                              {/* Expected Outcome Badge */}
                              {(s as any).expectedOutcome && (
                                <div
                                  className="relative p-3 rounded-2xl flex items-center gap-3 mb-6"
                                  style={{ background: `${s.accent}0d`, border: `1px solid ${s.accent}25` }}
                                >
                                  <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${s.accent}20` }}>
                                    <TrendingUp size={14} style={{ color: s.accent }} />
                                  </div>
                                  <div>
                                    <div className="text-[0.62rem] uppercase tracking-wider font-bold" style={{ color: getSoothingColor(s.accent, resolvedTheme === 'dark') }}>
                                      Expected Outcome
                                    </div>
                                    <div className="text-xs font-semibold" style={{ color: 'var(--foreground)' }}>
                                      {(s as any).expectedOutcome}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                            <div
                              className="relative flex items-center justify-between pt-5"
                              style={{ borderTop: '1px solid var(--border)' }}
                            >
                              <div
                                className="flex items-center gap-1.5 font-mono-z text-[0.65rem] uppercase tracking-widest transition-all duration-300 group-hover:gap-2.5"
                                style={{ color: s.accent }}
                              >
                                Explore {s.title} <ChevronRight size={13} aria-hidden="true" />
                              </div>
                              <div className="text-xs font-mono-z" style={{ color: '#3A4464' }}>
                                {s.technologies.slice(0, 2).join(' · ')}
                              </div>
                            </div>
                            <div
                              className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                              style={{ boxShadow: 'inset 0 0 0 1px rgba(39,118,234,0.3)' }}
                            />
                          </TiltCard>
                        </Link>
                      </motion.li>
                    );
                  })}
              </ul>
            </div>
          </div>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.li
                  key={s.slug}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link to={`/services/${s.slug}`} className="block h-full">
                    <TiltCard
                      className="relative rounded-2xl p-8 group overflow-hidden h-full transition-all duration-300 flex flex-col justify-between"
                      style={{
                        background: 'var(--card)',
                        border: '1px solid var(--border)',
                        backdropFilter: 'blur(14px)',
                      }}
                    >
                      <div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                        style={{
                          background: `radial-gradient(ellipse at 0% 0%, ${s.accent}12 0%, transparent 60%)`,
                        }}
                      />
                      <div className="flex-1 flex flex-col">
                        <div className="relative flex items-start justify-between mb-6">
                          <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center"
                            style={{
                              background: `${s.accent}18`,
                              border: `1px solid ${s.accent}40`,
                            }}
                          >
                            <Icon size={22} style={{ color: s.accent }} aria-hidden="true" />
                          </div>
                          <span
                            className="font-mono-z text-[0.6rem] uppercase tracking-wider px-3 py-1 rounded-full"
                            style={{
                              background: `${s.accent}15`,
                              color: getSoothingColor(s.accent, resolvedTheme === 'dark'),
                              border: `1px solid ${s.accent}30`,
                            }}
                          >
                            {SERVICE_CATS[s.slug]}
                          </span>
                        </div>
                        <h2
                          className="relative font-display text-2xl font-bold mb-2 group-hover:text-primary transition-colors"
                          style={{ color: 'var(--foreground)' }}
                        >
                          {s.title}
                        </h2>
                        <p
                          className="relative font-mono-z text-[0.7rem] uppercase tracking-wider mb-4"
                          style={{ color: getSoothingColor(s.accent, resolvedTheme === 'dark') }}
                        >
                          {s.tagline}
                        </p>
                        <p
                          className="relative text-sm leading-relaxed mb-6"
                          style={{ color: 'var(--muted-foreground)', lineHeight: '1.75' }}
                        >
                          {s.shortDesc}
                        </p>
                        <div className="relative flex flex-wrap gap-2 mb-8 mt-auto">
                          {s.features.slice(0, 3).map((f: string) => (
                            <span
                              key={f}
                              className="font-mono-z text-[0.58rem] uppercase tracking-wide px-2.5 py-1 rounded"
                              style={{
                                background: 'var(--border)',
                                color: 'var(--muted-foreground)',
                                border: '1px solid var(--border)',
                              }}
                            >
                              {f}
                            </span>
                          ))}
                          {s.features.length > 3 && (
                            <span
                              className="font-mono-z text-[0.58rem] uppercase tracking-wide px-2.5 py-1 rounded"
                              style={{
                                background: 'var(--border)',
                                color: 'var(--muted-foreground)',
                                border: '1px solid var(--border)',
                              }}
                            >
                              +{s.features.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                      <div
                        className="relative flex items-center justify-between pt-5"
                        style={{ borderTop: '1px solid var(--border)' }}
                      >
                        <div
                          className="flex items-center gap-1.5 font-mono-z text-[0.65rem] uppercase tracking-widest transition-all duration-300 group-hover:gap-2.5"
                          style={{ color: s.accent }}
                        >
                          Explore {s.title} <ChevronRight size={13} aria-hidden="true" />
                        </div>
                        <div className="text-xs font-mono-z" style={{ color: '#3A4464' }}>
                          {s.technologies.slice(0, 2).join(' · ')}
                        </div>
                      </div>
                      <div
                        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                        style={{ boxShadow: 'inset 0 0 0 1px rgba(39,118,234,0.3)' }}
                      />
                    </TiltCard>
                  </Link>
                </motion.li>
              );
            })}
          </ul>
        )}

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 rounded-2xl p-10 md:p-14 text-center relative overflow-hidden"
          style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at 50% 0%, var(--border) 0%, transparent 60%)',
            }}
          />
          <div className="relative">
            <SectionLabel>
              {pageData?.content_json?.cta?.label || 'Not sure where to start?'}
            </SectionLabel>
            <h2
              className="font-display text-3xl md:text-4xl font-bold mb-4"
              style={{ color: 'var(--foreground)' }}
            >
              {pageData?.content_json?.cta?.h2 || "Let's talk about your project"}
            </h2>
            <p
              className="text-sm leading-relaxed mb-8 max-w-lg mx-auto"
              style={{ color: 'var(--muted-foreground)' }}
            >
              {pageData?.content_json?.cta?.desc ||
                'Our team will help you identify the right combination of services for your business goals and budget. No obligation.'}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              {pageData?.content_json?.cta?.buttons ? (
                pageData.content_json.cta.buttons.map((btn: any, idx: number) => {
                  const isExternal = btn.url.startsWith('mailto:') || btn.url.startsWith('http');
                  const className = `inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-display font-bold text-sm transition-all duration-300 hover:gap-3.5 ${
                    idx === 0 ? 'hover:shadow-2xl' : 'hover:bg-muted'
                  }`;
                  const style =
                    idx === 0
                      ? {
                          background: 'linear-gradient(135deg,#2776ea,#00317a)',
                          color: '#fff',
                          boxShadow: '0 8px 32px rgba(39,118,234,0.4)',
                        }
                      : { border: '1px solid rgba(39,118,234,0.35)', color: 'var(--foreground)' };

                  return isExternal ? (
                    <a key={idx} href={btn.url} className={className} style={style}>
                      {btn.label} <ArrowRight size={15} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link key={idx} to={btn.url} className={className} style={style}>
                      {btn.label}
                    </Link>
                  );
                })
              ) : (
                <>
                  <Link
                    to="/brief"
                    className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-display font-bold text-sm transition-all duration-300 hover:gap-3.5 hover:shadow-2xl"
                    style={{
                      background: 'linear-gradient(135deg,#2776ea,#00317a)',
                      color: '#fff',
                      boxShadow: '0 8px 32px rgba(39,118,234,0.4)',
                    }}
                  >
                    Start a Project <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-display font-bold text-sm transition-all duration-300 hover:bg-muted"
                    style={{
                      border: '1px solid rgba(39,118,234,0.35)',
                      color: 'var(--foreground)',
                    }}
                  >
                    View Packages
                  </Link>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
