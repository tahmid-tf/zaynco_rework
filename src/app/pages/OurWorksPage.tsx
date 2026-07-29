import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { ArrowRight, ChevronRight, Layers, Target, Trophy, Check, ArrowLeft, ExternalLink } from 'lucide-react';
import { PageHero, TiltCard, SEO } from '../_shared';

// ── Case Studies Data ─────────────────────────────────────────────────────────

interface CaseStudy {
  id: string;
  category: 'Web' | 'Mobile' | 'IoT' | 'UI/UX' | 'Marketing' | 'Branding';
  title: string;
  client: string;
  tagline: string;
  image: string;
  accent: string;
  metrics: string[];
  challenge: string;
  solution: string;
  outcomes: string[];
  techUsed: string[];
  focus_keyword?: string;
  canonicalUrl?: string;
}

const DEFAULT_WORKS: CaseStudy[] = [
  {
    id: 'claris',
    category: 'Web',
    title: 'Claris Financial Analytics Platform',
    client: 'Claris Inc, USA',
    accent: '#8B5CF6',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format',
    tagline:
      'High-performance trading dashboard rendering millions of data points per second with latency under 100ms.',
    metrics: ['100ms telemetry speed', '99.99% uptime', '+24% user session time'],
    challenge:
      '<p>Claris needed to display real-time transaction logs, predictive analytics charts, and global telemetry data to brokers. The legacy stack choked under heavy data feeds.</p>',
    solution:
      '<p>We engineered a clean React dashboard utilizing WebGL-accelerated chart pipelines and WebSockets streams, backed by a cluster of Node.js telemetry nodes.</p>',
    outcomes: [
      'Optimized canvas rendering to process 10,000 updates/sec at a steady 60fps.',
      'Replaced standard REST polling with unified WebSockets streams.',
      'Achieved a 70% decrease in network data payload size.',
    ],
    techUsed: ['React', 'Node.js', 'WebSockets', 'Recharts', 'AWS Fargate', 'Redis'],
    canonicalUrl: 'https://zaynco.com/works/claris',
  },
  {
    id: 'smartagro',
    category: 'IoT',
    title: 'SmartAgro Automation System',
    client: 'Agriculture Ministry, LT',
    accent: '#F97316',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format',
    tagline:
      'Automated sensor mesh and monitoring platform built for large-scale agricultural greenhouses.',
    metrics: ['-35% labor costs', '+18% crop yields', '0% telemetry loss'],
    challenge:
      '<p>Monitoring agricultural parameters across remote greenhouses without cellular coverage, while ensuring fail-safe irrigation triggers.</p>',
    solution:
      '<p>Deployed an ESP32-based mesh sensor network transmitting data via local LoRa gateways and MQTT protocols, managed by a centralized React monitoring system.</p>',
    outcomes: [
      'Built custom offline-first firmware with local logging.',
      'Automated drip-irrigation controls, reducing manual errors.',
      'Delivered real-time telemetry dashboards.',
    ],
    techUsed: ['ESP32 Firmware', 'MQTT Broker', 'React', 'Grafana', 'InfluxDB'],
    canonicalUrl: 'https://zaynco.com/works/smartagro',
  },
  {
    id: 'turi',
    category: 'Mobile',
    title: 'Turi Travel Companion App',
    client: 'Turi Travel, Vilnius',
    accent: '#00E8FF',
    image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=500&fit=crop&auto=format',
    tagline:
      'Offline-first mobile application tracking tourist itineraries and routing without internet connectivity.',
    metrics: ['4.8★ app rating', '2M+ itineraries', '-60% crash reports'],
    challenge:
      '<p>Providing tourist routing, point-of-interest suggestions, and custom maps in rural regions where internet connectivity is unavailable.</p>',
    solution:
      '<p>Developed a cross-platform React Native app caching geographic tiles locally using a light SQLite synchronization protocol.</p>',
    outcomes: [
      'Configured automatic tile compression, keeping local map storage under 80MB.',
      'Implemented asynchronous state syncing.',
      'Achieved a 99.9% crash-free session rate.',
    ],
    techUsed: ['React Native', 'Expo', 'SQLite', 'Leaflet Maps', 'Firebase Sync'],
    canonicalUrl: 'https://zaynco.com/works/turi',
  },
];

export function OurWorksPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<string>('All');
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);
  const [dbWorks, setDbWorks] = useState<CaseStudy[]>([]);
  const [pageData, setPageData] = useState<any>(null);
  const [backendCats, setBackendCats] = useState<any[]>([]);
  const [isLoadingWorks, setIsLoadingWorks] = useState(true);

  // Sync route slug with active selected study
  useEffect(() => {
    if (slug) {
      const found = dbWorks.find((w) => w.id === slug);
      setSelectedStudy(found ?? null);
    } else {
      setSelectedStudy(null);
    }
  }, [slug, dbWorks]);

  useEffect(() => {
    fetch('/api/categories/public/works')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setBackendCats(data);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    fetch('/api/pages/works')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch((err) => console.error('Failed to fetch works page data:', err));
  }, []);

  useEffect(() => {
    setIsLoadingWorks(true);
    fetch('/api/works')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          setDbWorks(
            data.map((w: any) => ({
              id: w.slug || w.id,
              category: w.category,
              title: w.title,
              client: w.client,
              tagline: w.tagline,
              image: w.image,
              accent: w.accent,
              metrics: Array.isArray(w.metrics_json) ? w.metrics_json : [],
              challenge: w.challenge,
              solution: w.solution,
              outcomes: Array.isArray(w.outcomes_json) ? w.outcomes_json : [],
              techUsed: Array.isArray(w.tech_used_json) ? w.tech_used_json : [],
              focus_keyword: w.focus_keyword,
            })),
          );
        }
      })
      .catch((err) => console.error('Failed to fetch works:', err))
      .finally(() => setIsLoadingWorks(false));
  }, []);

  const fallbackStudies =
    Array.isArray(pageData?.content_json?.case_studies) &&
    pageData.content_json.case_studies.length > 0
      ? pageData.content_json.case_studies
      : DEFAULT_WORKS;

  const studies = dbWorks.length > 0 ? dbWorks : fallbackStudies;

  const worksSchema = {
    '@context': 'https://schema.org',
    '@graph': studies.map((cs: any) => ({
      '@type': 'CreativeWork',
      name: cs.title,
      creator: {
        '@type': 'Organization',
        name: 'Zaynco Solution',
        url: 'https://zaynco.com',
      },
      description: cs.tagline,
      ...(cs.focus_keyword ? { keywords: cs.focus_keyword } : {}),
    })),
  };

  useEffect(() => {
    if (!selectedStudy) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        navigate('/works');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedStudy, navigate]);

  // Parse text into paragraph and bullet point blocks
  const renderParagraphAndBullets = (text: string) => {
    if (!text) return null;
    const parts = text.split('\n');
    const paragraphLines: string[] = [];
    const bulletLines: string[] = [];

    parts.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('-') || trimmed.startsWith('•') || trimmed.startsWith('*')) {
        bulletLines.push(trimmed.replace(/^[-•*]\s*/, ''));
      } else if (trimmed) {
        paragraphLines.push(trimmed);
      }
    });

    return (
      <div className="space-y-4">
        {paragraphLines.map((para, idx) => (
          <p key={idx} className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {para}
          </p>
        ))}
        {bulletLines.length > 0 && (
          <ul className="list-disc pl-5 space-y-2">
            {bulletLines.map((bullet, idx) => (
              <li key={idx} className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {bullet}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  const customCatOrder = ['All', 'Web', 'Marketing', 'IoT', 'Mobile', 'Branding', 'UI/UX'];

  const rawCats =
    backendCats.length > 0
      ? [
          'All',
          ...backendCats
            .filter((bc: any) =>
              studies.some((item: any) => item.category === bc.name || item.category === bc.slug),
            )
            .map((bc: any) => bc.name),
        ]
      : ['All', ...Array.from(new Set(studies.map((item: any) => item.category))).filter(Boolean)];

  const displayedCats = Array.from(new Set(rawCats)).sort((a, b) => {
    const indexA = customCatOrder.findIndex((c) => c.toLowerCase() === a.toLowerCase());
    const indexB = customCatOrder.findIndex((c) => c.toLowerCase() === b.toLowerCase());
    const posA = indexA !== -1 ? indexA : 999;
    const posB = indexB !== -1 ? indexB : 999;
    return posA - posB;
  });

  const filtered =
    activeTab === 'All' ? studies : studies.filter((study: any) => study.category === activeTab);

  return (
    <>
      <SEO
        title={
          selectedStudy
            ? `${selectedStudy.title} | Zaynco Case Study`
            : pageData?.seo_title || 'Our Works & Case Studies'
        }
        description={
          selectedStudy
            ? selectedStudy.tagline
            : pageData?.seo_desc ||
              'Explore our portfolio of scalable web applications, native mobile developments, custom IoT integrations, and premium UI/UX case studies.'
        }
        schema={
          selectedStudy
            ? {
                '@context': 'https://schema.org',
                '@type': 'CreativeWork',
                name: selectedStudy.title,
                description: selectedStudy.tagline,
                creator: {
                  '@type': 'Organization',
                  name: 'Zaynco Solution',
                  url: 'https://zaynco.com',
                },
              }
            : worksSchema
        }
        canonicalUrl={
          selectedStudy ? `https://zaynco.com/works/${selectedStudy.id}` : pageData?.canonical_url
        }
        ogTitle={selectedStudy ? selectedStudy.title : pageData?.og_title}
        ogDescription={selectedStudy ? selectedStudy.tagline : pageData?.og_desc}
        ogImage={selectedStudy ? selectedStudy.image : pageData?.og_image}
        ogImageAlt={selectedStudy ? selectedStudy.title : pageData?.og_image_alt}
        robots={pageData?.robots}
      />

      {slug ? (
        selectedStudy ? (
          <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-28 pb-20">
            {/* Navigation back */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-8"
            >
              <button
                onClick={() => navigate('/works')}
                className="inline-flex items-center gap-2 font-mono-z text-xs sm:text-sm uppercase tracking-[0.18em] text-muted-foreground hover:text-primary transition-colors duration-200 cursor-pointer"
              >
                <ArrowLeft size={14} /> Back to Case Studies
              </button>
            </motion.div>

            {/* Split Hero Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="lg:col-span-7 flex flex-col gap-5 sm:gap-6 items-start"
              >
                <span className="inline-block font-mono-z text-xs font-semibold uppercase tracking-[0.25em] text-[#2776ea] px-3.5 py-1 rounded-full bg-[#2776ea]/10 border border-[#2776ea]/20">
                  {selectedStudy.category} Case Study
                </span>
                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground leading-tight tracking-tight">
                  {selectedStudy.title}
                </h1>
                <p className="font-mono-z text-xs uppercase tracking-widest text-muted-foreground">
                  Client: {selectedStudy.client}
                </p>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {selectedStudy.tagline}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="lg:col-span-5 relative group"
              >
                {/* Accent glow behind image */}
                <div
                  className="absolute -inset-2 rounded-3xl opacity-20 blur-2xl transition duration-1000 group-hover:opacity-30"
                  style={{
                    background: `radial-gradient(circle, ${selectedStudy.accent || '#2776ea'} 0%, transparent 70%)`,
                  }}
                />
                <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl aspect-[16/10]">
                  <img
                    src={selectedStudy.image}
                    alt={selectedStudy.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format';
                    }}
                  />
                </div>
              </motion.div>
            </div>

            {/* Metrics Band */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-10">
              {selectedStudy.metrics.map((metric, i) => (
                <motion.div
                  key={metric}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.4 }}
                  className="p-4 rounded-xl border border-border bg-card/45 backdrop-blur-md flex items-center gap-3.5 hover:border-primary/30 transition-all duration-300 group"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary flex-shrink-0">
                    <Trophy size={14} />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[0.6rem] font-semibold font-mono-z uppercase tracking-widest text-[#2776ea] block">
                      Impact #{i + 1}
                    </span>
                    <div className="font-display text-sm sm:text-base font-bold text-foreground leading-tight group-hover:text-primary transition-colors duration-300">
                      {metric}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Core Details (Challenge, Solution, Outcomes, Tech) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
              {/* Left Column: Challenge & Solution */}
              <div className="lg:col-span-7 space-y-8">
                {/* Challenge */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center flex-shrink-0">
                      <Target size={16} />
                    </div>
                    <h2 className="font-display text-lg font-bold text-foreground">
                      The Challenge
                    </h2>
                  </div>
                  <div className="pl-10">{renderParagraphAndBullets(selectedStudy.challenge)}</div>
                </div>

                <hr className="border-border pl-10" />

                {/* Solution */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center flex-shrink-0">
                      <Layers size={16} />
                    </div>
                    <h2 className="font-display text-lg font-bold text-foreground">The Solution</h2>
                  </div>
                  <div className="pl-10">{renderParagraphAndBullets(selectedStudy.solution)}</div>
                </div>
              </div>

              {/* Right Column: Outcomes & Technologies */}
              <div className="lg:col-span-5 space-y-8">
                {/* Outcomes Card */}
                <div className="p-6 rounded-2xl border border-border bg-card/30 backdrop-blur-sm space-y-6">
                  <h3 className="font-mono-z text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#2776ea]">
                    Key Outcomes
                  </h3>
                  <div className="space-y-4">
                    {selectedStudy.outcomes.map((outcome, idx) => (
                      <div key={idx} className="flex gap-4 items-start text-sm">
                        <div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mt-0.5 flex-shrink-0">
                          <Check size={10} />
                        </div>
                        <span className="text-muted-foreground leading-relaxed">{outcome}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technologies Card */}
                <div className="p-6 rounded-2xl border border-border bg-card/30 backdrop-blur-sm space-y-4">
                  <h3 className="font-mono-z text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#2776ea]">
                    Technologies Deployed
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedStudy.techUsed.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-z text-xs font-medium px-4 py-2 bg-border/40 text-muted-foreground border border-border/60 rounded-full hover:border-primary/45 hover:text-foreground transition-all duration-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Action CTA */}
            <div className="relative rounded-3xl overflow-hidden border border-border bg-card p-6 sm:p-8 lg:p-10 text-center group">
              <div
                className="absolute -inset-10 rounded-full opacity-10 blur-3xl pointer-events-none transition duration-1000 group-hover:opacity-15"
                style={{
                  background: `radial-gradient(circle, ${selectedStudy.accent || '#2776ea'} 0%, transparent 70%)`,
                }}
              />
              <div className="max-w-2xl mx-auto space-y-6 relative">
                <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">
                  Interested in building a similar project?
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Let's collaborate to architect a secure, high-performance solution tailored to
                  your operational scale and objectives.
                </p>
                <div className="pt-4 flex flex-wrap gap-4 justify-center">
                  <a
                    href={selectedStudy.canonicalUrl || 'https://zaynco.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 border border-primary/40 text-primary hover:bg-primary/10"
                  >
                    Visit Live Platform <ExternalLink size={14} />
                  </a>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-lg shadow-primary/20 hover:shadow-primary/45 hover:-translate-y-0.5 cursor-pointer"
                    style={{ background: 'linear-gradient(135deg,#2776ea,#00317a)', color: '#fff' }}
                  >
                    Start Your Project <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : /* Loading or Not Found States */
        isLoadingWorks ? (
          <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-36 pb-32 animate-pulse space-y-12">
            <div className="h-6 w-32 bg-border rounded-full" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-7 space-y-6">
                <div className="h-10 w-3/4 bg-border rounded-lg" />
                <div className="h-4 w-1/4 bg-border rounded-full" />
                <div className="h-24 w-full bg-border rounded-2xl" />
              </div>
              <div className="lg:col-span-5 h-64 bg-border rounded-2xl" />
            </div>
          </div>
        ) : (
          <div className="max-w-md mx-auto text-center pt-48 pb-32 space-y-6">
            <h2 className="font-display text-2xl font-bold text-foreground">
              Case Study Not Found
            </h2>
            <p className="text-sm text-muted-foreground">
              The case study you are looking for does not exist or has been moved.
            </p>
            <button
              onClick={() => navigate('/works')}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full font-display font-bold text-xs bg-primary text-white cursor-pointer"
            >
              <ArrowLeft size={13} /> Back to Works
            </button>
          </div>
        )
      ) : (
        /* Works Grid (All case studies) */
        <>
          <PageHero
            label="Case Studies"
            accent="#00E8FF"
            title={
              <>
                {'Digital Solutions Crafted to'} <br />
                <span
                  style={{
                    background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Perform and Scale
                </span>
              </>
            }
            subtitle="We build tools that solve genuine business problems. Explore our technical portfolios spanning enterprise web systems, native mobile platforms, and IoT hardware installations."
          />

          {/* ── Tabs */}
          <div className="max-w-7xl mx-auto px-5 lg:px-8 mb-12">
            <div className="flex flex-wrap gap-2">
              {displayedCats.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveTab(cat)}
                  className="px-5 py-2 rounded-full font-mono-z text-[0.65rem] uppercase tracking-[0.15em] transition-all duration-200 cursor-pointer"
                  style={{
                    background: activeTab === cat ? '#2776ea' : 'var(--card)',
                    color: activeTab === cat ? '#fff' : 'var(--muted-foreground)',
                    border: `1px solid ${activeTab === cat ? '#2776ea' : 'var(--border)'}`,
                    boxShadow: activeTab === cat ? '0 0 20px rgba(39,118,234,0.35)' : 'none',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* ── Case Studies Grid */}
          <div className="max-w-7xl mx-auto px-5 lg:px-8 pb-32">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((study: any, i: number) => (
                <motion.div
                  key={study.id}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <TiltCard
                    onClick={() => {
                      navigate(`/works/${study.id}`);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="cursor-pointer relative rounded-2xl group overflow-hidden h-full flex flex-col transition-all duration-300"
                    style={{
                      background: 'var(--card)',
                      border: '1px solid var(--border)',
                      backdropFilter: 'blur(14px)',
                    }}
                  >
                    {/* Visual Frame */}
                    <div
                      className="relative aspect-[16/10] overflow-hidden w-full"
                      style={{ borderBottom: '1px solid var(--border)' }}
                    >
                      <img
                        src={study.image}
                        alt={study.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-30" />
                      {/* Category badge — high-contrast brand blue badge */}
                      <div
                        className="absolute top-3.5 left-3.5 font-mono-z text-[0.62rem] font-bold uppercase tracking-widest px-3 py-1 rounded-full text-white shadow-md z-10"
                        style={{
                          background: '#2776ea',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
                          border: '1px solid rgba(255,255,255,0.25)',
                        }}
                      >
                        {study.category}
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <span
                          className="font-mono-z text-[0.6rem] uppercase tracking-widest block mb-1.5"
                          style={{ color: 'var(--muted-foreground)' }}
                        >
                          {study.client}
                        </span>
                        <h2
                          className="font-display text-xl font-bold mb-3 group-hover:text-primary transition-colors duration-200"
                          style={{ color: 'var(--foreground)' }}
                        >
                          {study.title}
                        </h2>
                        <p
                          className="text-xs leading-relaxed mb-6"
                          style={{ color: 'var(--muted-foreground)', lineHeight: '1.7' }}
                        >
                          {study.tagline.substring(0, 100)}...
                        </p>
                      </div>

                      <div>
                        {/* Metrics — unified blue palette */}
                        <div className="flex flex-wrap gap-1.5 mb-5">
                          {study.metrics.map((m: string) => (
                            <span
                              key={m}
                              className="font-mono-z text-[0.55rem] tracking-wide px-2.5 py-1 rounded-full"
                              style={{
                                background: 'rgba(39,118,234,0.08)',
                                color: '#2776ea',
                                border: '1px solid rgba(39,118,234,0.2)',
                              }}
                            >
                              {m}
                            </span>
                          ))}
                        </div>

                        {/* CTA row — unified brand blue */}
                        <div
                          className="flex items-center gap-1.5 font-mono-z text-[0.65rem] uppercase tracking-widest pt-4 text-primary group-hover:gap-2.5 transition-all duration-200"
                          style={{ borderTop: '1px solid var(--border)' }}
                        >
                          View Case Study <ChevronRight size={13} />
                        </div>
                      </div>
                    </div>
                    {/* Unified brand-blue hover border glow */}
                    <div
                      className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                      style={{
                        boxShadow: 'inset 0 0 0 1.5px rgba(39,118,234,0.5)',
                        background: 'rgba(39,118,234,0.015)',
                      }}
                    />
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
