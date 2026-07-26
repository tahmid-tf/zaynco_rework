import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router';
import { ArrowRight, Mail } from 'lucide-react';
import { PageHero, SectionLabel, SEO, TiltCard } from '../_shared';

// ── Portfolio Data ────────────────────────────────────────────────────────────

const PORTFOLIO_ITEMS = [
  {
    name: 'Strategic Finance & Investment Ltd.',
    img: 'https://zaynco.com/wp-content/uploads/2022/05/1.png',
  },
  { name: 'NM Group Bangladesh', img: 'https://zaynco.com/wp-content/uploads/2022/05/6.png' },
  { name: 'Sitak Electronics Ltd.', img: 'https://zaynco.com/wp-content/uploads/2022/05/3.png' },
  { name: 'BK Flowers Kuwait', img: 'https://zaynco.com/wp-content/uploads/2022/05/2.png' },
  { name: 'Fabones | Sonic Group', img: 'https://zaynco.com/wp-content/uploads/2022/05/11.png' },
  { name: 'Mustache Digital', img: 'https://zaynco.com/wp-content/uploads/2022/05/4.png' },
  { name: 'LCSCF Bangladesh', img: 'https://zaynco.com/wp-content/uploads/2022/05/5.png' },
  { name: 'Light House Bangladesh', img: 'https://zaynco.com/wp-content/uploads/2022/05/7.png' },
  { name: 'Tung Tung Entertainment', img: 'https://zaynco.com/wp-content/uploads/2022/05/9.png' },
  { name: 'Remians | DRMC', img: 'https://zaynco.com/wp-content/uploads/2022/05/10.png' },
  { name: 'Mehboob Optics', img: 'https://zaynco.com/wp-content/uploads/2022/05/8.png' },
  {
    name: 'Wolora Ashfaque & Associates',
    img: 'https://zaynco.com/wp-content/uploads/2022/05/12.png',
  },
];

// ── Valued Clients Data ────────────────────────────────────────────────────────

const CLIENTS = [
  {
    name: 'Strategic Finance Limited SFIL',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Strategic-Finance-Limited-SFIL.png',
  },
  {
    name: 'The Indie Room',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/The-Indie-Room.png',
  },
  { name: 'Claris Inc', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Claris-Inc.png' },
  {
    name: 'Sitak Industries Pvt. Ltd',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Sitak-Industries-Pvt.-Ltd.png',
  },
  {
    name: 'Sand Castle Beach Resort',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Sand-Castle-Beach-Resort.png',
  },
  { name: 'Shoishob', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Shoishob.png' },
  { name: 'Sana Plastic', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Sana-Plastic.png' },
  {
    name: 'N.M Group Bangladesh',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/N.M-Group-Bangladesh.png',
  },
  {
    name: 'Remains ORWA',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Remains-_-ORWA.png',
  },
  { name: 'Women In IP', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Women-In-IP.png' },
  {
    name: 'Plus Group Bangladesh',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Plus-Group-Bangladesh.png',
  },
  { name: 'Queen Angels', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Queen-Angels.png' },
  { name: 'Moon E Meen', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Moon-E-Meen.png' },
  {
    name: 'Lighthouse Bangladesh NGO',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Lighthouse-Bangladesh-NGO.png',
  },
  { name: 'Macomm', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Macomm.png' },
  { name: 'Markedium', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Markedium.png' },
  {
    name: 'Mustache Digital',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Mustache-Digital.png',
  },
  { name: 'LCSCF', logo: 'https://zaynco.com/wp-content/uploads/2023/01/LCSCF.png' },
  {
    name: 'Jessore Dairy',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Jessore-Dairy.png',
  },
  {
    name: 'Wolora Ashfaque Associates',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Wolora-Ashfaque-Associates.png',
  },
  { name: 'Tung Tang', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Tung-Tang.png' },
  { name: 'Trendy Hub', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Trendy-Hub.png' },
  { name: 'The Kite', logo: 'https://zaynco.com/wp-content/uploads/2023/01/The-Kite.png' },
  { name: 'Splash', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Splash.png' },
  {
    name: 'Normand Residential',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Normand-Residential.png',
  },
  {
    name: 'Gazipur Pourashava',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Gazipur-Pourashava.png',
  },
  {
    name: 'Glenrich International School',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Glenrich-International-School.png',
  },
  {
    name: 'FV Bangladesh',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/FV-Bangladesh.png',
  },
  { name: 'BK Flowers', logo: 'https://zaynco.com/wp-content/uploads/2023/01/BK-Flowers.png' },
  {
    name: 'Aristo Corporation Limited',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Aristo-Corporation-Limited.png',
  },
  {
    name: 'Bookworm Bangladesh',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Bookworm-Bangladesh.png',
  },
  {
    name: 'Colorplus Masterbatch',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Colorplus-Masterbatch.png',
  },
  { name: 'NSU Yes', logo: 'https://zaynco.com/wp-content/uploads/2023/01/NSU-Yes.png' },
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
      .catch((err) => console.error('Failed to fetch profile page data:', err));
  }, []);
  const profileSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'Zaynco Solutions Company Profile',
    description:
      'Explore our digital engineering capabilities, core operations infrastructure, client success portfolios, and ESG framework compliance.',
    mainEntity: {
      '@type': 'Organization',
      name: 'Zaynco Solutions',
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
      <PageHero
        label={pageData?.content_json?.hero?.label || 'Company Profile'}
        accent={pageData?.content_json?.hero?.accent || '#00E8FF'}
        title={
          <>
            {pageData?.content_json?.hero?.title_lines?.[0] || 'Discover Our Journey, Vision &'}
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {pageData?.content_json?.hero?.title_lines?.[1] || 'Technical Credentials'}
            </span>
          </>
        }
        subtitle={
          pageData?.content_json?.hero?.subtitle ||
          'Explore our digital engineering capabilities, core operations infrastructure, client success portfolios, and ESG framework compliance via the interactive profile below.'
        }
      />

      {/* ── Canva Embed Section */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 pb-16">
        <div
          className="relative w-full rounded-2xl overflow-hidden p-1.5"
          style={{
            background: 'rgba(13,17,35,0.65)',
            border: '1px solid rgba(39,118,234,0.25)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
            backdropFilter: 'blur(14px)',
          }}
        >
          <div
            className="relative w-full overflow-hidden rounded-xl bg-white/90 dark:bg-card/90"
            style={{
              paddingTop: '56.25%', // 16:9 Aspect Ratio
              willChange: 'transform',
            }}
          >
            <iframe
              loading="lazy"
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                top: 0,
                left: 0,
                border: 'none',
                padding: 0,
                margin: 0,
              }}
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
            {(pageData?.content_json?.portfolio?.items || PORTFOLIO_ITEMS).map(
              (item: any, i: number) => (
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
              ),
            )}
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

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 md:gap-5">
            {(pageData?.content_json?.clients?.items || CLIENTS).map((client: any, i: number) => (
              <motion.div
                key={client.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 8) * 0.03, duration: 0.4 }}
                className="flex items-center justify-center aspect-square hover:scale-[1.05] transition-transform duration-300"
              >
                <img
                  src={client.logo}
                  alt={client.name}
                  loading="lazy"
                  className="w-full h-full object-contain"
                />
              </motion.div>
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
