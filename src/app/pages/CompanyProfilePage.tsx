import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router';
import { ArrowRight, Mail } from 'lucide-react';
import { PageHero, SectionLabel, SEO, TiltCard } from '../_shared';

// ── Portfolio Data ────────────────────────────────────────────────────────────

const PORTFOLIO_ITEMS = [
  {
    name: 'Strategic Finance & Investment Ltd.',
    img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'NM Group Bangladesh',
    img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Sitak Electronics Ltd.',
    img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'BK Flowers Kuwait',
    img: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Fabones | Sonic Group',
    img: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Mustache Digital',
    img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'LCSCF Bangladesh',
    img: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Light House Bangladesh',
    img: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Tung Tung Entertainment',
    img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Remians | DRMC',
    img: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Mehboob Optics',
    img: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&h=500&fit=crop&auto=format',
  },
  {
    name: 'Wolora Ashfaque & Associates',
    img: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800&h=500&fit=crop&auto=format',
  },
];

// ── Valued Clients Data ────────────────────────────────────────────────────────

const CLIENTS = [
  {
    name: 'Strategic Finance Limited SFIL',
    logo: '/uploads/strategic-finance-limited-sfil-47ff10.webp',
  },
  {
    name: 'The Indie Room',
    logo: '/uploads/the-indie-room-8ca424.webp',
  },
  { name: 'Claris Inc', logo: '/uploads/claris-inc-aeb114.webp' },
  {
    name: 'Sitak Industries Pvt. Ltd',
    logo: '/uploads/sitak-industries-pvt-ltd-d9d393.webp',
  },
  {
    name: 'Sand Castle Beach Resort',
    logo: '/uploads/sand-castle-beach-resort-b1959e.webp',
  },
  { name: 'Shoishob', logo: '/uploads/shoishob-28fb29.webp' },
  { name: 'Sana Plastic', logo: '/uploads/sana-plastic-b95bd4.webp' },
  {
    name: 'N.M Group Bangladesh',
    logo: '/uploads/n-m-group-bangladesh-8132a7.webp',
  },
  {
    name: 'Remains ORWA',
    logo: '/uploads/remains-orwa-309f47.webp',
  },
  { name: 'Women In IP', logo: '/uploads/women-in-ip-03cce1.webp' },
  {
    name: 'Plus Group Bangladesh',
    logo: '/uploads/plus-group-bangladesh-600b2a.webp',
  },
  { name: 'Queen Angels', logo: '/uploads/queen-angels-9a8c82.webp' },
  { name: 'Moon E Meen', logo: '/uploads/moon-e-meen-d8fe59.webp' },
  {
    name: 'Lighthouse Bangladesh NGO',
    logo: '/uploads/lighthouse-bangladesh-ngo-6a7010.webp',
  },
  { name: 'Macomm', logo: '/uploads/macomm-1e7082.webp' },
  { name: 'Markedium', logo: '/uploads/markedium-1cabdf.webp' },
  {
    name: 'Mustache Digital',
    logo: '/uploads/mustache-digital-6189dc.webp',
  },
  { name: 'LCSCF', logo: '/uploads/lcscf-0a875e.webp' },
  {
    name: 'Jessore Dairy',
    logo: '/uploads/jessore-dairy-b32c13.webp',
  },
  {
    name: 'Wolora Ashfaque Associates',
    logo: '/uploads/wolora-ashfaque-associates-62e6aa.webp',
  },
  { name: 'Tung Tang', logo: '/uploads/tung-tang-19f620.webp' },
  { name: 'Trendy Hub', logo: '/uploads/trendy-hub-be4223.webp' },
  { name: 'The Kite', logo: '/uploads/the-kite-2882e2.webp' },
  { name: 'Splash', logo: '/uploads/splash-4b6629.webp' },
  {
    name: 'Normand Residential',
    logo: '/uploads/normand-residential-147a8a.webp',
  },
  {
    name: 'Gazipur Pourashava',
    logo: '/uploads/gazipur-pourashava-042030.webp',
  },
  {
    name: 'Glenrich International School',
    logo: '/uploads/glenrich-international-school-6c6e84.webp',
  },
  {
    name: 'FV Bangladesh',
    logo: '/uploads/fv-bangladesh-444776.webp',
  },
  { name: 'BK Flowers', logo: '/uploads/bk-flowers-708c28.webp' },
  {
    name: 'Aristo Corporation Limited',
    logo: '/uploads/aristo-corporation-limited-58055e.webp',
  },
  {
    name: 'Bookworm Bangladesh',
    logo: '/uploads/bookworm-bangladesh-004489.webp',
  },
  {
    name: 'Colorplus Masterbatch',
    logo: '/uploads/colorplus-masterbatch-300497.webp',
  },
  { name: 'NSU Yes', logo: '/uploads/nsu-yes-ebccc6.webp' },
];

const PARTNERS = [
  { name: 'Markedium', logo: '/uploads/markedium-476eb3.webp' },
  { name: 'Host Tonic', logo: '/uploads/host-tonic-41e708.webp' },
  { name: 'PSQR', logo: '/uploads/psqr-48cdcf.webp' },
  { name: 'Blackboard Strategies', logo: '/uploads/blackboard-strategies-c02d21.webp' },
  { name: 'Crossword M&C', logo: '/uploads/crossword-m-c-a39fb9.webp' },
  { name: 'Mustache', logo: '/uploads/mustache-ff36ac.webp' },
  { name: 'InfoTotan', logo: '/uploads/info-titan-90a8c2.webp' },
  { name: '4C Communications', logo: '/uploads/4c-com-6e79b7.webp' },
  { name: 'Macomm', logo: '/uploads/macomm-257da7.webp' },
  { name: 'ZM Studio', logo: '/uploads/zm-studio-928c16.webp' },
];

export function CompanyProfilePage() {
  const [pageData, setPageData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/pages/profile')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch(console.error);
  }, []);

  const rawPartners = (() => {
    const items = pageData?.content_json?.partners?.items;
    if (
      Array.isArray(items) &&
      items.length > 0 &&
      !items.some((i: any) => typeof i.logo === 'string' && i.logo.includes('/uploads/clients/'))
    ) {
      return items;
    }
    return PARTNERS;
  })();

  const rawPortfolio = (() => {
    const items = pageData?.content_json?.portfolio?.items;
    if (
      Array.isArray(items) &&
      items.length > 0 &&
      !items.some(
        (i: any) =>
          typeof i.img === 'string' &&
          (i.img.includes('/uploads/11-') ||
            i.img.includes('/uploads/8-') ||
            i.img.includes('strategic-finance-limited-sfil-47ff10.webp')),
      )
    ) {
      return items;
    }
    return PORTFOLIO_ITEMS;
  })();

  const rawClients = (() => {
    const items = pageData?.content_json?.clients?.items;
    if (
      Array.isArray(items) &&
      items.length >= 10 &&
      !items.some((i: any) => typeof i.logo === 'string' && i.logo.includes('wp-content'))
    ) {
      return items;
    }
    return CLIENTS;
  })();

  const duplicatedPartners = (() => {
    if (!rawPartners || rawPartners.length === 0) return [];
    const repeats = Math.max(4, Math.ceil(24 / rawPartners.length));
    const list: any[] = [];
    for (let i = 0; i < repeats; i++) {
      list.push(...rawPartners);
    }
    return list;
  })();

  const profileSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'Zaynco Solution Company Profile',
    description:
      'Explore our digital engineering capabilities, core operations infrastructure, client success portfolios, and ESG framework compliance.',
    mainEntity: {
      '@type': 'Organization',
      name: 'Zaynco Solution',
      url: 'https://zaynco.com',
    },
  };

  return (
    <>
      <SEO
        title={pageData?.seo_title || 'Company Profile & Credentials'}
        description={
          pageData?.seo_desc ||
          'Access our interactive Company Profile detailing our engineering methods, Vilnius & Dhaka hubs, tech credentials, and client portfolios.'
        }
        schema={profileSchema}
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

      {/* ── Page Hero */}
      <PageHero
        label={pageData?.content_json?.hero?.label || 'Company Profile'}
        accent={pageData?.content_json?.hero?.accent || '#00E8FF'}
        title={
          <>
            Discover Our Journey, Vision &
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Technical Credentials
            </span>
          </>
        }
        subtitle={
          pageData?.content_json?.hero?.subtitle ||
          'Explore our digital engineering capabilities, core operations infrastructure, client success portfolios, and ESG framework compliance via the interactive profile below.'
        }
      />

      {/* ── Canva Presentation Embed */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-12">
        <div className="rounded-2xl overflow-hidden border border-border shadow-2xl bg-card">
          <div
            className="relative w-full overflow-hidden"
            style={{
              paddingTop: '56.25%' /* 16:9 aspect ratio */,
            }}
          >
            <iframe
              className="absolute inset-0 w-full h-full border-0"
              src={
                pageData?.embed?.url ||
                'https://www.canva.com/design/DAHOpBHSfm0/-qe4NIY_-lI9k4hdpu2ErA/view?embed'
              }
              allowFullScreen={true}
              allow="fullscreen"
              title={pageData?.embed?.credit_label || 'Zaynco Company Profile'}
            />
          </div>
        </div>

        {/* Credits */}
        <div
          className="mt-4 flex items-center justify-between text-xs font-mono-z"
          style={{ color: 'var(--muted-foreground)' }}
        >
          <span>{pageData?.embed?.credit_label || 'Zaynco Company Profile'}</span>
          <a
            href={
              pageData?.embed?.canva_url ||
              'https://www.canva.com/design/DAHOpBHSfm0/-qe4NIY_-lI9k4hdpu2ErA/view'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary underline transition-colors"
          >
            Open in Canva
          </a>
        </div>
      </section>

      {/* ── Scraped Portfolio Section */}
      <section
        className="py-20 md:py-28 relative border-t"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="mb-16 text-center max-w-xl mx-auto">
            <SectionLabel>
              {pageData?.content_json?.portfolio?.label || 'Client Success'}
            </SectionLabel>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 text-[var(--foreground)]">
              {pageData?.content_json?.portfolio?.h2 || 'Our Project Works'}
            </h2>
            <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              {pageData?.content_json?.portfolio?.intro ||
                'A selection of software platforms, corporate web portals, and custom system solutions designed and executed by our distributed team.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {rawPortfolio.map((item: any, i: number) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <TiltCard
                  className="rounded-2xl overflow-hidden group border transition-all duration-300 hover:shadow-2xl"
                  style={{
                    background: 'var(--card)',
                    borderColor: 'var(--border)',
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  <div
                    className="aspect-square overflow-hidden relative"
                    style={{ borderBottom: '1px solid var(--border)' }}
                  >
                    <img
                      src={item.img}
                      alt={item.name}
                      width="400"
                      height="400"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format';
                      }}
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06080F]/50 via-transparent to-transparent opacity-60" />
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-sm font-bold text-[var(--foreground)] group-hover:text-primary transition-colors duration-200">
                      {item.name}
                    </h3>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Client Logos Section */}
      <section
        className="py-20 md:py-28 relative border-t"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="mb-16 text-center max-w-xl mx-auto">
            <SectionLabel>
              {pageData?.content_json?.clients?.label || 'Collaborations'}
            </SectionLabel>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 text-[var(--foreground)]">
              {pageData?.content_json?.clients?.h2 || 'Our Valued Clients'}
            </h2>
            <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              {pageData?.content_json?.clients?.intro ||
                'We engineer solutions for forward-thinking enterprises, NGOs, retail networks, and financial institutions globally.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 xl:grid-cols-8 gap-1 sm:gap-1.5 md:gap-2">
            {rawClients.map((client: any, i: number) => (
              <motion.div
                key={`${client.name}-${i}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 8) * 0.03, duration: 0.4 }}
                className="flex items-center justify-center p-0 rounded-xl overflow-hidden transition-all duration-300 group relative"
              >
                <img
                  src={client.logo}
                  alt={client.name}
                  title={client.name}
                  width="160"
                  height="96"
                  loading="lazy"
                  className="w-full h-auto max-h-32 sm:max-h-36 md:max-h-40 object-contain rounded-xl scale-105 group-hover:scale-110 transition-transform duration-300"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Partner Logos Section (Award-winning Auto-Scrolling Marquee) */}
      <section
        className="py-20 md:py-28 relative border-t overflow-hidden"
        style={{ borderColor: 'var(--border)' }}
      >
        {/* Subtle ambient radial background lighting */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(39,118,234,0.03) 0%, transparent 70%)',
          }}
        />

        <div className="max-w-7xl mx-auto px-5 lg:px-8 mb-14 text-center">
          <SectionLabel>
            {pageData?.content_json?.partners?.label || 'Strategic Ecosystem'}
          </SectionLabel>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 text-[var(--foreground)]">
            {pageData?.content_json?.partners?.h2 || 'Our Partners'}
          </h2>
          <p className="text-xs leading-relaxed text-[var(--muted-foreground)] max-w-xl mx-auto">
            {pageData?.content_json?.partners?.intro ||
              'We collaborate with global technology providers, cloud platforms, and innovation alliances to deliver end-to-end excellence.'}
          </p>
        </div>

        {/* Marquee Wrapper with soft edge gradient masks & pause-on-hover */}
        <div className="relative w-full overflow-hidden marquee-container py-2">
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
            {duplicatedPartners.map((partner: any, idx: number) => (
              <div
                key={`${partner.name || 'partner'}-${idx}`}
                className="w-40 sm:w-48 h-20 sm:h-24 px-5 py-3 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-300 group/card relative select-none bg-white border border-slate-200/80 shadow-sm"
              >
                {/* Subtle hover accent glow & border */}
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 50%, rgba(39,118,234,0.1) 0%, transparent 80%)',
                    border: '1px solid rgba(39,118,234,0.35)',
                    boxShadow: '0 8px 24px rgba(39,118,234,0.12)',
                  }}
                />

                <img
                  src={partner.logo}
                  alt={partner.name || 'Partner Logo'}
                  width="160"
                  height="64"
                  loading="lazy"
                  className="w-full h-full object-contain filter contrast-[1.05] group-hover/card:scale-105 transition-transform duration-300"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA / Connect Hook */}
      <section
        className="py-20 md:py-28 relative overflow-hidden bg-opacity-[0.015]"
        style={{ background: 'rgba(39,118,234,0.01)', borderTop: '1px solid var(--border)' }}
      >
        <div className="max-w-4xl mx-auto px-5 lg:px-8 text-center relative z-10">
          <SectionLabel>{pageData?.content_json?.cta?.label || 'Partner with Us'}</SectionLabel>
          <h2 className="font-display font-bold text-3xl md:text-5xl mb-6 text-[var(--foreground)] leading-tight">
            {pageData?.content_json?.cta?.h2_lines?.[0] || 'Ready to Engineer Your'}
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {pageData?.content_json?.cta?.h2_lines?.[1] || 'Next Digital Breakthrough?'}
            </span>
          </h2>
          <p className="text-sm md:text-base leading-relaxed max-w-xl mx-auto mb-10 text-[var(--muted-foreground)]">
            {pageData?.content_json?.cta?.desc ||
              'Whether you want to modernize a legacy enterprise system, roll out an IoT smart automation network, or scale a product global web application — our team is ready to execute.'}
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to={pageData?.content_json?.cta?.buttons?.[0]?.url || '/brief'}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full font-display font-bold text-sm transition-all duration-300 hover:gap-3.5 hover:shadow-2xl"
              style={{
                background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
                color: '#fff',
                boxShadow: '0 10px 40px rgba(39,118,234,0.35)',
              }}
            >
              {pageData?.content_json?.cta?.buttons?.[0]?.label || 'Plan Your Project Brief'}{' '}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <a
              href={pageData?.content_json?.cta?.buttons?.[1]?.url || 'mailto:hello@zaynco.com'}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full font-display font-bold text-sm transition-all duration-300 hover:bg-muted border"
              style={{ borderColor: 'rgba(39,118,234,0.3)', color: 'var(--foreground)' }}
            >
              <Mail size={15} aria-hidden="true" />{' '}
              {pageData?.content_json?.cta?.buttons?.[1]?.label || 'hello@zaynco.com'}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
