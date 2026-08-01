import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  Users,
  Check,
  Zap,
  ShoppingCart,
  TrendingUp,
  Smartphone,
  Palette,
  Cpu,
  ShieldCheck,
  Bot,
} from 'lucide-react';
import { PRODUCTS, TiltCard, SectionLabel, PageHero, FeatureCheck, SEO } from '../_shared';

// Map product id or title to beautiful icons and accents
const PRODUCT_ASSETS: Record<
  string,
  {
    icon: any;
    accent: string;
    badge?: string;
    tagline: string;
    deliveryTime: string;
    ideal: string[];
    pricePeriod?: string;
  }
> = {
  aiworkflow: {
    icon: Bot,
    accent: '#00E8FF',
    tagline: 'Automate repetitive works — live hassle-free',
    deliveryTime: '2–4 weeks',
    ideal: ['Businesses with repetitive workflows', 'Ops & Support teams', 'Scaling Startups'],
  },
  launchkit: {
    icon: Zap,
    accent: '#6B35FF',
    badge: 'Best for Startups',
    tagline: 'Your complete digital launchpad',
    deliveryTime: '4–6 weeks',
    ideal: ['Startups', 'New businesses', 'Freelancers'],
  },
  growthsuite: {
    icon: TrendingUp,
    accent: '#10B981',
    badge: 'Most Popular',
    tagline: 'Your always-on digital marketing engine',
    deliveryTime: 'Live within 5 business days',
    ideal: ['Growing businesses', 'eCommerce brands', 'B2B companies'],
    pricePeriod: '/mo',
  },
  appfirst: {
    icon: Smartphone,
    accent: '#00E8FF',
    tagline: 'Go mobile, fast — without compromising quality',
    deliveryTime: '10–16 weeks',
    ideal: ['Product companies', 'Funded startups', 'SMEs going mobile'],
  },
  brandforge: {
    icon: Palette,
    accent: '#A855F7',
    tagline: 'A complete brand identity, crafted to last decades',
    deliveryTime: '3–5 weeks',
    ideal: ['New businesses', 'Companies rebranding', 'Professional services'],
  },
  smartconnect: {
    icon: Cpu,
    accent: '#F97316',
    tagline: 'Automate the physical world with intelligent IoT',
    deliveryTime: '6–10 weeks',
    ideal: ['Farms & fisheries', 'Factories & warehouses', 'Commercial buildings'],
  },
  storeengine: {
    icon: ShoppingCart,
    accent: '#F43F5E',
    tagline: 'A revenue-first eCommerce platform, ready to sell',
    deliveryTime: '6–8 weeks',
    ideal: ['Retailers', 'D2C brands', 'Wholesale businesses'],
  },
  staffaugmentation: {
    icon: Users,
    accent: '#EC4899',
    tagline: 'Scale your development capacity with dedicated engineers',
    deliveryTime: 'Onboarded in 48 hours',
    ideal: ['Tech companies', 'SMEs scaling teams', 'Enterprise IT'],
  },
  dpp: {
    icon: ShieldCheck,
    accent: '#F59E0B',
    tagline: 'Digital Product Passport (DPP) compliance',
    deliveryTime: 'Audit & setup in 3–5 weeks',
    ideal: ['Brands selling in EU', 'Manufacturers', 'Textile/Battery sectors'],
  },
};

const DEFAULT_ASSET = {
  icon: ShoppingCart,
  accent: '#2776ea',
  tagline: 'Premium digital product package',
  deliveryTime: '4-8 weeks',
  ideal: ['SMEs', 'Scaling Brands'],
};

export function ProductsPage() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageData, setPageData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/pages/products')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.content_json === 'string') {
          try {
            data.content_json = JSON.parse(data.content_json);
          } catch {}
        }
        setPageData(data);
      })
      .catch((err) => console.error('Failed to fetch products page data:', err));
  }, []);

  // Fetch dynamic packages from MySQL API
  useEffect(() => {
    const fetchProds = async () => {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const data = await res.json();
          setDbProducts(data as any[]);
        }
      } catch (err) {
        console.error('Failed to load dynamic products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProds();
  }, []);

  // Map db products to include beautiful layout details
  const displayProducts =
    dbProducts.length > 0
      ? dbProducts.map((p) => {
          // Attempt to match asset styling based on title/id
          const key = p.title.toLowerCase().replace(/[^a-z]/g, '');
          const asset = PRODUCT_ASSETS[key] || PRODUCT_ASSETS[p.id] || DEFAULT_ASSET;

          return {
            id: p.id,
            name: p.title,
            description: p.description,
            priceFrom: p.price === 0 ? 'Custom Price' : `$${p.price.toLocaleString()}`,
            features: (() => {
              if (Array.isArray(p.features_json)) return p.features_json;
              if (typeof p.features_json === 'string') {
                try {
                  const parsed = JSON.parse(p.features_json);
                  if (Array.isArray(parsed)) return parsed;
                } catch (e) {
                  console.error('Failed to parse features_json:', p.features_json, e);
                }
              }
              return [];
            })(),
            icon: asset.icon,
            accent: p.accent || asset.accent || '#00E8FF',
            badge: asset.badge,
            tagline: asset.tagline,
            deliveryTime: asset.deliveryTime,
            ideal: asset.ideal,
            pricePeriod: asset.pricePeriod || null,
            schemaJson: p.schema_json || null,
          };
        })
      : PRODUCTS; // Fallback to rich static items if DB seeding is not finished

  const productsSchema = {
    '@context': 'https://schema.org',
    '@graph': displayProducts.map((p) => ({
      '@type': 'Product',
      name: p.name,
      description: p.description,
      ...(p.schemaJson?.keywords ? { keywords: p.schemaJson.keywords } : {}),
      offers: {
        '@type': 'Offer',
        ...(p.priceFrom !== 'Custom Price'
          ? { price: p.priceFrom.replace(/[^0-9.]/g, ''), priceCurrency: 'EUR' }
          : {}),
        priceValidUntil: '2027-12-31',
        availability: 'https://schema.org/InStock',
      },
    })),
  };

  return (
    <>
      <SEO
        title={pageData?.seo_title || 'Predictable Digital Product Bundles'}
        description={
          pageData?.seo_desc ||
          'Six fixed-scope, clear-timeline product packages bridging software design and execution into predictable deliverables.'
        }
        schema={productsSchema}
        canonicalUrl={pageData?.canonical_url}
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />

      <PageHero
        label={pageData?.content_json?.hero?.label || 'Digital Products'}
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
              Packaged solutions
              <br />
              <span
                style={{
                  background: 'linear-gradient(135deg,#2776ea,#00E8FF)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                ready to deploy
              </span>
            </>
          )
        }
        subtitle={
          pageData?.content_json?.hero?.subtitle ||
          "Battle-tested product bundles — each combining Zaynco's best services into a single, predictable engagement. Clear scope, clear pricing, clear outcomes."
        }
        accent={pageData?.content_json?.hero?.accent || '#00E8FF'}
      />

      {/* ── Value props */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(
            pageData?.content_json?.value_props || [
              {
                icon: '⚡',
                label: 'Fixed Scope',
                desc: 'Know exactly what you get before you commit.',
              },
              {
                icon: '📅',
                label: 'Clear Timeline',
                desc: 'Every product has a defined delivery window.',
              },
              {
                icon: '🛡',
                label: 'Post-Launch Support',
                desc: 'All packages include post-delivery warranty.',
              },
            ]
          ).map((v: any) => (
            <div
              key={v.label}
              className="rounded-xl px-5 py-4 flex items-start gap-3"
              style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
            >
              <span className="text-xl flex-shrink-0" aria-hidden="true">
                {v.icon}
              </span>
              <div>
                <div
                  className="font-display text-sm font-bold mb-0.5"
                  style={{ color: 'var(--foreground)' }}
                >
                  {v.label}
                </div>
                <div
                  className="text-xs leading-relaxed"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {v.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Products grid */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {displayProducts.map((product, i) => {
            const Icon = product.icon;
            const isExpanded = expanded === product.id;

            return (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ delay: i * 0.08, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <TiltCard
                  className="relative rounded-2xl overflow-hidden flex flex-col transition-all duration-300"
                  style={{
                    background: 'var(--card)',
                    border: `1px solid var(--border)`,
                    backdropFilter: 'blur(14px)',
                    height: '100%',
                  }}
                >
                  {/* Accent top bar */}
                  <div
                    className="h-[3px] w-full"
                    style={{
                      background: `linear-gradient(90deg, ${product.accent}, ${product.accent}40)`,
                    }}
                  />

                  {/* Card body */}
                  <div className="p-7 flex flex-col flex-1">
                    {/* Badge */}
                    {product.badge && (
                      <div
                        className="inline-flex self-start mb-4 px-3 py-1 rounded-full font-mono-z text-[0.58rem] uppercase tracking-wider"
                        style={{
                          background: `${product.accent}18`,
                          color: product.accent,
                          border: `1px solid ${product.accent}35`,
                        }}
                      >
                        {product.badge}
                      </div>
                    )}

                    {/* Icon + name row */}
                    <div className="flex items-center gap-3 mb-1">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          background: `${product.accent}18`,
                          border: `1px solid ${product.accent}35`,
                        }}
                      >
                        <Icon size={19} style={{ color: product.accent }} aria-hidden="true" />
                      </div>
                      <h3
                        className="font-display text-xl font-bold"
                        style={{ color: 'var(--foreground)' }}
                      >
                        {product.name}
                      </h3>
                    </div>

                    <p
                      className="font-mono-z text-[0.65rem] uppercase tracking-wider mb-4"
                      style={{ color: product.accent }}
                    >
                      {product.tagline}
                    </p>

                    <p
                      className="text-sm leading-relaxed mb-6"
                      style={{ color: 'var(--muted-foreground)', lineHeight: '1.75' }}
                    >
                      {product.description}
                    </p>

                    {/* Price */}
                    <div className="mb-6">
                      {product.priceFrom !== 'Custom Price' && (
                        <div
                          className="font-mono-z text-[0.68rem] uppercase tracking-widest font-semibold mb-1"
                          style={{ color: 'var(--muted-foreground)' }}
                        >
                          Starts from
                        </div>
                      )}
                      <div className="flex items-baseline gap-1">
                        <span
                          className="font-display text-3xl font-bold"
                          style={{ color: 'var(--foreground)' }}
                        >
                          {product.priceFrom}
                        </span>
                        {product.pricePeriod && (
                          <span
                            className="font-mono-z text-sm"
                            style={{ color: 'var(--muted-foreground)' }}
                          >
                            {product.pricePeriod}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Feature list (collapsed or expanded) */}
                    <div
                      className={`space-y-3 mb-6 overflow-hidden transition-all duration-500 ${isExpanded ? '' : 'max-h-[160px]'}`}
                      style={{
                        maskImage: isExpanded
                          ? 'none'
                          : 'linear-gradient(to bottom, black 60%, transparent 100%)',
                      }}
                    >
                      {product.features.map((f: string) => (
                        <FeatureCheck key={f} text={f} accent={product.accent} />
                      ))}
                    </div>

                    {/* Toggle */}
                    <button
                      onClick={() => setExpanded(isExpanded ? null : product.id)}
                      className="font-mono-z text-[0.62rem] uppercase tracking-wider mb-6 text-left transition-colors hover:text-primary"
                      style={{ color: product.accent }}
                    >
                      {isExpanded
                        ? 'Show less ↑'
                        : `Show all ${product.features.length} features ↓`}
                    </button>

                    {/* Meta tags */}
                    <div className="flex flex-wrap gap-2 mb-8">
                      <div
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono-z text-[0.58rem] uppercase tracking-wider"
                        style={{
                          background: 'var(--border)',
                          color: 'var(--muted-foreground)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <Clock size={10} aria-hidden="true" /> {product.deliveryTime}
                      </div>
                      {product.ideal.map((tag: string) => (
                        <div
                          key={tag}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono-z text-[0.58rem] uppercase tracking-wider"
                          style={{
                            background: 'var(--border)',
                            color: 'var(--muted-foreground)',
                            border: '1px solid var(--border)',
                          }}
                        >
                          <Users size={10} aria-hidden="true" /> {tag}
                        </div>
                      ))}
                    </div>

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* CTA */}
                    {product.id === 'smartconnect' ||
                    product.id === 'offshore-staff-augmentation' ||
                    product.id === 'staff-augmentation' ||
                    product.id === 'dpp' ? (
                      <a
                        href={`mailto:hello@zaynco.com?subject=Enquiry: ${product.name}`}
                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-display font-semibold text-sm transition-all duration-300 hover:gap-3"
                        style={{
                          background: `linear-gradient(135deg, ${product.accent}, ${product.accent}bb)`,
                          color: '#fff',
                          boxShadow: `0 8px 26px ${product.accent}35`,
                        }}
                      >
                        Contact Us <ArrowRight size={15} />
                      </a>
                    ) : (
                      <Link
                        to="/brief"
                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-display font-semibold text-sm transition-all duration-300 hover:gap-3"
                        style={{
                          background: `linear-gradient(135deg, ${product.accent}, ${product.accent}bb)`,
                          color:
                            product.accent === '#2776ea' ||
                            product.accent === '#A855F7' ||
                            product.accent === '#6B35FF'
                              ? '#fff'
                              : '#06080F',
                          boxShadow: `0 8px 26px ${product.accent}35`,
                        }}
                      >
                        Get Started <ArrowRight size={15} />
                      </Link>
                    )}
                  </div>
                </TiltCard>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* ── Comparison note */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl overflow-hidden relative"
          style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at 0% 50%, var(--border) 0%, transparent 50%)',
            }}
          />

          <div className="relative grid md:grid-cols-2 gap-0">
            {/* Left */}
            <div className="p-10 md:p-14" style={{ borderRight: '1px solid var(--border)' }}>
              <SectionLabel>All packages include</SectionLabel>
              <h3
                className="font-display text-2xl font-bold mb-6"
                style={{ color: 'var(--foreground)' }}
              >
                Standard guarantees across every product
              </h3>
              <div className="space-y-3.5">
                {(
                  pageData?.content_json?.includes_list || [
                    'Dedicated project manager',
                    'Weekly progress updates',
                    'Source code & asset ownership',
                    'Staging environment for review',
                    'Post-launch warranty period',
                    'Transparent, itemized invoicing',
                  ]
                ).map((item: string) => (
                  <div
                    key={item}
                    className="flex items-center gap-2.5 text-sm"
                    style={{ color: 'var(--muted-foreground)' }}
                  >
                    <div
                      className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        background: 'rgba(39,118,234,0.15)',
                        border: '1px solid rgba(39,118,234,0.3)',
                      }}
                    >
                      <Check size={9} style={{ color: '#2776ea' }} />
                    </div>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Right */}
            <div className="p-10 md:p-14">
              <SectionLabel>
                {pageData?.content_json?.custom?.label || 'Need something custom?'}
              </SectionLabel>
              <h3
                className="font-display text-2xl font-bold mb-4"
                style={{ color: 'var(--foreground)' }}
              >
                {pageData?.content_json?.custom?.h2 || "We'll build it around you"}
              </h3>
              {pageData?.content_json?.custom?.desc ? (
                <div
                  className="text-sm leading-relaxed mb-8 content-rich"
                  style={{ color: 'var(--muted-foreground)', lineHeight: '1.78' }}
                  dangerouslySetInnerHTML={{ __html: pageData.content_json.custom.desc }}
                />
              ) : (
                <p
                  className="text-sm leading-relaxed mb-8"
                  style={{ color: 'var(--muted-foreground)', lineHeight: '1.78' }}
                >
                  None of these packages match your exact needs? Our services can be scoped,
                  combined, and priced to fit your unique project — from solo startup to enterprise
                  scale.
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                {pageData?.content_json?.custom?.buttons ? (
                  pageData.content_json.custom.buttons.map((btn: any, idx: number) => {
                    const isExternal = btn.url.startsWith('mailto:') || btn.url.startsWith('http');
                    const className = `inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-display font-semibold text-sm transition-all hover:gap-3 ${
                      idx === 0 ? 'hover:shadow-2xl' : 'hover:bg-muted'
                    }`;
                    const style =
                      idx === 0
                        ? {
                            background: 'linear-gradient(135deg,#2776ea,#00317a)',
                            color: '#fff',
                            boxShadow: '0 8px 30px rgba(39,118,234,0.4)',
                          }
                        : { border: '1px solid rgba(39,118,234,0.3)', color: 'var(--foreground)' };

                    return isExternal ? (
                      <a key={idx} href={btn.url} className={className} style={style}>
                        {btn.label} <ArrowRight size={14} />
                      </a>
                    ) : (
                      <Link key={idx} to={btn.url} className={className} style={style}>
                        {btn.label}
                      </Link>
                    );
                  })
                ) : (
                  <>
                    <a
                      href="mailto:hello@zaynco.com"
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-display font-semibold text-sm transition-all hover:gap-3"
                      style={{
                        background: 'linear-gradient(135deg,#2776ea,#00317a)',
                        color: '#fff',
                        boxShadow: '0 8px 30px rgba(39,118,234,0.4)',
                      }}
                    >
                      Request Custom Quote <ArrowRight size={14} />
                    </a>
                    <Link
                      to="/services"
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-display font-semibold text-sm transition-all hover:bg-muted"
                      style={{
                        border: '1px solid rgba(39,118,234,0.3)',
                        color: 'var(--foreground)',
                      }}
                    >
                      Browse Services
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── FAQ-style trust section */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pb-24">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <SectionLabel>Common Questions</SectionLabel>
          <div className="grid md:grid-cols-2 gap-5">
            {(
              pageData?.content_json?.faq || [
                {
                  q: 'Can I upgrade my package after the project starts?',
                  a: '<p><strong>Yes</strong>. You can extend or upgrade your package at any stage of the project. Any additional work or scope will be clearly discussed and quoted before we proceed.</p>',
                },
                {
                  q: 'Do you work with clients outside Bangladesh?',
                  a: '<p><strong>Yes</strong>. We work with clients worldwide. With a European office in Vilnius, Lithuania, our async-first communication process allows us to collaborate smoothly across different countries and time zones.</p>',
                },
                {
                  q: 'What happens after the project is delivered?',
                  a: '<p>Every package includes a <strong>post-launch warranty period</strong> for added peace of mind. We also offer ongoing support retainers for maintenance, updates, improvements, and future growth.</p>',
                },
                {
                  q: 'How do payments work?',
                  a: '<p>Payments are made in milestones throughout the project. Our standard payment schedule is <strong>40% upfront</strong>, <strong>40% at the project midpoint</strong>, and the final <strong>20% upon delivery</strong>.</p>',
                },
              ]
            ).map((faq: any) => (
              <div
                key={faq.q}
                className="rounded-xl p-6"
                style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
              >
                <h4
                  className="font-display text-base font-bold mb-2"
                  style={{ color: 'var(--foreground)' }}
                >
                  {faq.q}
                </h4>
                {faq.a.startsWith('<') ? (
                  <div
                    className="text-sm leading-relaxed content-rich"
                    style={{ color: 'var(--muted-foreground)', lineHeight: '1.75' }}
                    dangerouslySetInnerHTML={{ __html: faq.a }}
                  />
                ) : (
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: 'var(--muted-foreground)', lineHeight: '1.75' }}
                  >
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </>
  );
}
