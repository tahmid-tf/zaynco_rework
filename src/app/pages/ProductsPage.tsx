import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ElementType, RefCallback } from 'react';
import { Link } from 'react-router';
import * as Accordion from '@radix-ui/react-accordion';
import DOMPurify from 'dompurify';
import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Mail,
  MoveRight,
  Package,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { PRODUCTS } from '../_shared';
import { SEO } from '../components/seo/SEO';
import { useCmsPage } from '../lib/cmsPage';
import { useEntrances } from '../lib/pageMotion';
import { fetchPublicJson } from '../lib/publicData';
import './ProductsPage.css';

type Action = { label: string; url: string };
type ProductRecord = {
  id: string;
  title: string;
  description: string;
  price: number | string;
  features_json?: string[] | string;
  schema_json?: { keywords?: string[] } | string;
};
type ProductsContent = {
  hero?: { label?: string; title_lines?: string[]; subtitle?: string };
  value_props?: { icon?: string; label: string; desc: string }[];
  includes_list?: string[];
  custom?: { label?: string; h2?: string; desc?: string; buttons?: Action[] };
  faq?: { q: string; a: string }[];
};
type PageRecord = {
  content_json?: ProductsContent | string;
  seo_title?: string;
  seo_desc?: string;
  canonical_url?: string;
  og_title?: string;
  og_desc?: string;
  og_image?: string;
  og_image_alt?: string;
  robots?: string;
};

const PRODUCT_ASSETS: Record<
  string,
  {
    badge?: string;
    tagline: string;
    deliveryTime: string;
    ideal: string[];
    pricePeriod?: string;
  }
> = {
  aiworkflow: {
    tagline: 'Automate repetitive works — live hassle-free',
    deliveryTime: '2–4 weeks',
    ideal: ['Businesses with repetitive workflows', 'Ops & Support teams', 'Scaling Startups'],
  },
  launchkit: {
    badge: 'Best for Startups',
    tagline: 'Your complete digital launchpad',
    deliveryTime: '4–6 weeks',
    ideal: ['Startups', 'New businesses', 'Freelancers'],
  },
  growthsuite: {
    badge: 'Most Popular',
    tagline: 'Your always-on digital marketing engine',
    deliveryTime: 'Live within 5 business days',
    ideal: ['Growing businesses', 'eCommerce brands', 'B2B companies'],
    pricePeriod: '/mo',
  },
  appfirst: {
    tagline: 'Go mobile, fast — without compromising quality',
    deliveryTime: '10–16 weeks',
    ideal: ['Product companies', 'Funded startups', 'SMEs going mobile'],
  },
  brandforge: {
    tagline: 'A complete brand identity, crafted to last decades',
    deliveryTime: '3–5 weeks',
    ideal: ['New businesses', 'Companies rebranding', 'Professional services'],
  },
  smartconnect: {
    tagline: 'Automate the physical world with intelligent IoT',
    deliveryTime: '6–10 weeks',
    ideal: ['Farms & fisheries', 'Factories & warehouses', 'Commercial buildings'],
  },
  storeengine: {
    tagline: 'A revenue-first eCommerce platform, ready to sell',
    deliveryTime: '6–8 weeks',
    ideal: ['Retailers', 'D2C brands', 'Wholesale businesses'],
  },
  staffaugmentation: {
    tagline: 'Scale your development capacity with dedicated engineers',
    deliveryTime: 'Onboarded in 48 hours',
    ideal: ['Tech companies', 'SMEs scaling teams', 'Enterprise IT'],
  },
  dpp: {
    tagline: 'Digital Product Passport (DPP) compliance',
    deliveryTime: 'Audit & setup in 3–5 weeks',
    ideal: ['Brands selling in EU', 'Manufacturers', 'Textile/Battery sectors'],
  },
};

const DEFAULT_ASSET: (typeof PRODUCT_ASSETS)[string] = {
  tagline: 'Premium digital product package',
  deliveryTime: '4-8 weeks',
  ideal: ['SMEs', 'Scaling Brands'],
};

// Package icons come from the shared product list; CMS-only packages fall back to these.
const PRODUCT_ICONS: Record<string, ElementType> = {
  ...Object.fromEntries(PRODUCTS.map(({ id, icon }) => [id, icon])),
  staffaugmentation: Users,
  'staff-augmentation': Users,
  'offshore-staff-augmentation': Users,
  dpp: ScanLine,
};

const CUSTOM_PRICE = 'Custom Price';
const FEATURE_PREVIEW_COUNT = 3;
const CONTACT_PACKAGES = new Set([
  'smartconnect',
  'offshore-staff-augmentation',
  'staff-augmentation',
  'dpp',
]);
const VALUE_ICONS = [Zap, CalendarDays, ShieldCheck];
const DEFAULT_VALUES = [
  { label: 'Fixed Scope', desc: 'Know exactly what you get before you commit.' },
  { label: 'Clear Timeline', desc: 'Every product has a defined delivery window.' },
  { label: 'Post-Launch Support', desc: 'All packages include post-delivery warranty.' },
];
const DEFAULT_INCLUDES = [
  'Dedicated project manager',
  'Weekly progress updates',
  'Source code & asset ownership',
  'Staging environment for review',
  'Post-launch warranty period',
  'Transparent, itemized invoicing',
];
const DEFAULT_ACTIONS = [
  { label: 'Request Custom Quote', url: 'mailto:hello@zaynco.com' },
  { label: 'Browse Services', url: '/services' },
];
const DEFAULT_FAQ = [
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
];

const stagger = (index: number) => ({ '--home-stagger': Math.min(index, 12) }) as CSSProperties;

function readJson<T>(value?: T | string): T | undefined {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}

function normalizeProduct(product: ProductRecord) {
  const key = product.title.toLowerCase().replace(/[^a-z]/g, '');
  const asset = PRODUCT_ASSETS[key] || PRODUCT_ASSETS[product.id] || DEFAULT_ASSET;
  const price = Number(product.price);
  const features = readJson<string[]>(product.features_json);
  return {
    ...asset,
    icon: PRODUCT_ICONS[product.id] || PRODUCT_ICONS[key],
    id: product.id,
    name: product.title,
    description: product.description,
    priceFrom: price > 0 ? '$' + price.toLocaleString('en-US') : CUSTOM_PRICE,
    features: Array.isArray(features)
      ? features.filter((feature) => typeof feature === 'string' && feature.trim())
      : [],
    schemaJson: readJson<{ keywords?: string[] }>(product.schema_json),
  };
}

function PackageCard({
  product,
  open,
  onToggle,
  entranceRef,
}: {
  product: Omit<ReturnType<typeof normalizeProduct>, 'schemaJson'>;
  open: boolean;
  onToggle: () => void;
  entranceRef: RefCallback<HTMLElement>;
}) {
  const custom = product.priceFrom === CUSTOM_PRICE;
  const titleId = 'package-' + product.id;
  const preview = product.features.slice(0, FEATURE_PREVIEW_COUNT);
  const cardRef = useRef<HTMLElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleHandler = useRef(onToggle);
  toggleHandler.current = onToggle;
  // Keep the panel mounted while it plays its closing animation.
  const [panelMounted, setPanelMounted] = useState(open);
  if (open && !panelMounted) setPanelMounted(true);
  const closing = panelMounted && !open;

  useEffect(() => {
    if (!closing) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Fallback in case animationend never fires.
    const timer = window.setTimeout(() => setPanelMounted(false), reduce ? 0 : 420);
    return () => window.clearTimeout(timer);
  }, [closing]);
  const contact = CONTACT_PACKAGES.has(product.id);
  const actionLabel = contact ? 'Contact Us' : 'Get Started';
  const actionContent = (
    <>
      <span>{actionLabel}</span>
    </>
  );

  const Icon = product.icon || Package;

  // The full feature list opens in a panel over the card body, so the card (and its row) keeps
  // its size. Escape or a click outside the card closes it; focus moves in and back out.
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus({ preventScroll: true });

    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      toggleHandler.current();
      toggleRef.current?.focus({ preventScroll: true });
    }
    function onPointer(event: PointerEvent) {
      if (cardRef.current && !cardRef.current.contains(event.target as Node))
        toggleHandler.current();
    }

    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  function closePanel() {
    onToggle();
    toggleRef.current?.focus({ preventScroll: true });
  }

  const action = contact ? (
    <a
      className="products-card-action"
      href={'mailto:hello@zaynco.com?subject=' + encodeURIComponent('Enquiry: ' + product.name)}
    >
      {actionContent}
    </a>
  ) : (
    <Link className="products-card-action" to="/brief">
      {actionContent}
    </Link>
  );

  return (
    <article
      ref={(element) => {
        cardRef.current = element;
        entranceRef(element);
      }}
      className={'products-card' + (custom ? ' products-card-quote' : '')}
      data-package={product.id}
      data-featured={product.badge ? '' : undefined}
      aria-labelledby={titleId}
    >
      <div className="products-card-head">
        <div className="products-card-top">
          <span className="products-card-icon" aria-hidden="true">
            <Icon size={20} />
          </span>
          <div>
            <h2 id={titleId}>{product.name}</h2>
            <p className="products-tagline">{product.tagline}</p>
          </div>
        </div>
        <div className="products-price-row">
          <div>
            <p className="products-price-label">{custom ? 'Pricing' : 'Starts from'}</p>
            <p className={'products-price' + (custom ? ' products-price-custom' : '')}>
              {product.priceFrom}
              {!custom && product.pricePeriod && <span>{product.pricePeriod}</span>}
            </p>
          </div>
          {product.badge && (
            <span className="products-price-badge">
              <Sparkles size={13} aria-hidden="true" />
              {product.badge}
            </span>
          )}
        </div>
      </div>

      {/* Body rows (copy, features, meta, action) line up across a grid row via subgrid. */}
      <div className="products-card-body">
        <p className="products-copy">{product.description}</p>
        <div className="products-card-features">
          {product.features.length > 0 && (
            <>
              <p className="products-card-label">What's included</p>
              <ul className="products-checklist" role="list">
                {preview.map((feature, index) => (
                  <li key={index} style={stagger(index)}>
                    <span className="products-check">
                      <Check size={12} aria-hidden="true" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {product.features.length > FEATURE_PREVIEW_COUNT && (
            <button
              ref={toggleRef}
              type="button"
              className="home-text-link products-feature-toggle"
              aria-controls={titleId + '-features'}
              aria-expanded={open}
              aria-haspopup="dialog"
              onClick={onToggle}
            >
              Show all {product.features.length} features{' '}
              <ChevronDown size={15} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="products-package-meta">
          <p className="products-delivery">
            <Clock size={15} aria-hidden="true" />
            <span>Delivery</span>
            <strong>{product.deliveryTime}</strong>
          </p>
          <p className="products-card-label">Ideal for</p>
          <ul role="list" aria-label="Ideal for">
            {product.ideal.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="products-card-footer">{action}</div>

        {panelMounted && (
          <div
            className="products-features-panel"
            data-closing={closing ? '' : undefined}
            inert={closing || undefined}
            onAnimationEnd={(event) => {
              if (closing && event.target === event.currentTarget) setPanelMounted(false);
            }}
            id={titleId + '-features'}
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId + '-features-title'}
          >
            <div className="products-features-panel-head">
              <p id={titleId + '-features-title'} className="products-card-label">
                What's included
              </p>
              <span className="products-features-count">{product.features.length} features</span>
              <button
                ref={closeRef}
                type="button"
                className="products-features-close"
                aria-label={'Close ' + product.name + ' features'}
                onClick={closePanel}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <ul className="products-checklist products-features-panel-list" role="list">
              {product.features.map((feature, index) => (
                <li key={index} style={stagger(index)}>
                  <span className="products-check">
                    <Check size={12} aria-hidden="true" />
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <div className="products-features-panel-foot">{action}</div>
          </div>
        )}
      </div>
    </article>
  );
}

export function ProductsPage() {
  const [expanded, setExpanded] = useState<string>();
  const [dbProducts, setDbProducts] = useState<ProductRecord[]>();
  const { page: pageData, heroReady } = useCmsPage<PageRecord>('products');
  const entranceRef = useEntrances();

  useEffect(() => {
    let active = true;
    fetchPublicJson<ProductRecord[]>('/api/products')
      .then((records) => {
        if (active) setDbProducts(Array.isArray(records) ? records : []);
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error('Failed to load products:', error);
        setDbProducts([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const content = readJson<ProductsContent>(pageData?.content_json);
  const products = dbProducts?.length ? dbProducts.map(normalizeProduct) : PRODUCTS;
  const titleLines = content?.hero?.title_lines?.filter((line) => line.trim());
  const title = titleLines?.length ? titleLines : ['Packaged solutions', 'ready to deploy'];
  const productsSchema = {
    '@context': 'https://schema.org',
    '@graph': products.map((product) => ({
      '@type': 'Product',
      name: product.name,
      description: product.description,
      ...(product.schemaJson?.keywords ? { keywords: product.schemaJson.keywords } : {}),
      offers: {
        '@type': 'Offer',
        ...(product.priceFrom !== CUSTOM_PRICE
          ? { price: product.priceFrom.replace(/[^0-9.]/g, ''), priceCurrency: 'EUR' }
          : {}),
        priceValidUntil: '2027-12-31',
        availability: 'https://schema.org/InStock',
      },
    })),
  };

  return (
    <div className="zayn-products">
      <SEO
        title={pageData?.seo_title || 'Predictable Digital Product Bundles'}
        description={
          pageData?.seo_desc ||
          'Six fixed-scope, clear-timeline product packages bridging software design and execution into predictable deliverables.'
        }
        schema={productsSchema}
        canonicalUrl={pageData?.canonical_url}
        canonicalPath="/products"
        ogTitle={pageData?.og_title}
        ogDescription={pageData?.og_desc}
        ogImage={pageData?.og_image}
        ogImageAlt={pageData?.og_image_alt}
        robots={pageData?.robots}
      />

      <header className="home-wrap products-hero" data-hero-ready={heroReady ? '' : undefined}>
        <p className="home-kicker">{content?.hero?.label || 'Digital Products'}</p>
        <h1>
          {title.map((line, index) => (
            <span key={index}>{line} </span>
          ))}
        </h1>
        <p className="products-copy">
          {content?.hero?.subtitle ||
            "Battle-tested product bundles — each combining Zaynco's best services into a single, predictable engagement. Clear scope, clear pricing, clear outcomes."}
        </p>
      </header>

      <div className="home-wrap products-values">
        {(content?.value_props ?? DEFAULT_VALUES).map(({ label, desc }, index) => {
          const Icon = VALUE_ICONS[index] ?? Check;
          return (
            <div
              key={index}
              ref={entranceRef}
              className="home-feature-card home-rounded products-value"
            >
              <span className="home-icon-tile" aria-hidden="true">
                <Icon size={20} />
              </span>
              <div>
                <strong>{label}</strong>
                <p className="products-copy">{desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <section
        className="home-section home-surface-alt products-catalog"
        aria-label="Product packages"
      >
        <div className="home-wrap">
          <div className="products-catalog-head">
            <p className="home-kicker">Packages</p>
            <p className="products-catalog-count" aria-live="polite">
              {dbProducts === undefined
                ? 'Loading packages…'
                : products.length + (products.length === 1 ? ' package' : ' packages')}
            </p>
          </div>
          {dbProducts === undefined ? (
            <>
              <p className="sr-only" role="status">
                Loading product packages…
              </p>
              <div className="products-grid" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="products-card products-card-skeleton" />
                ))}
              </div>
            </>
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <PackageCard
                  key={product.id}
                  product={product}
                  open={expanded === product.id}
                  onToggle={() => setExpanded(expanded === product.id ? undefined : product.id)}
                  entranceRef={entranceRef}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="home-wrap home-section products-comparison">
        <section
          ref={entranceRef}
          className="products-includes"
          aria-labelledby="products-includes"
        >
          <p className="home-kicker">All packages include</p>
          <h2 id="products-includes">Standard guarantees across every product</h2>
          <ul className="products-checklist products-includes-list" role="list">
            {(content?.includes_list ?? DEFAULT_INCLUDES).map((item, index) => (
              <li key={index} style={stagger(index)}>
                <span className="products-check">
                  <Check size={12} aria-hidden="true" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
        <section ref={entranceRef} className="products-custom" aria-labelledby="products-custom">
          <p className="home-kicker">{content?.custom?.label || 'Need something custom?'}</p>
          <h2 id="products-custom">{content?.custom?.h2 || "We'll build it around you"}</h2>
          {content?.custom?.desc ? (
            <div
              className="products-copy"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content.custom.desc) }}
            />
          ) : (
            <p className="products-copy">
              None of these packages match your exact needs? Our services can be scoped, combined,
              and priced to fit your unique project — from solo startup to enterprise scale.
            </p>
          )}
          <div className="home-actions">
            {(content?.custom?.buttons ?? DEFAULT_ACTIONS).map(({ label, url }, index) => {
              const className =
                'home-button ' + (index === 0 ? 'home-button-accent' : 'home-button-outline');
              return /^(mailto:|https?:)/i.test(url) ? (
                <a key={index} href={url} className={className}>
                  {label} <MoveRight size={16} aria-hidden="true" />
                </a>
              ) : (
                <Link key={index} to={url} className={className}>
                  {label}
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <section
        className="home-section home-surface-alt products-faq"
        aria-labelledby="products-faq-title"
      >
        <div className="home-wrap products-faq-layout">
          <div ref={entranceRef} className="products-faq-head">
            <p className="home-kicker">FAQ</p>
            <h2 id="products-faq-title">Common Questions</h2>
            <p className="products-copy">
              Still unsure which package fits? Write to us and we will help you choose.
            </p>
            <a className="home-text-link products-faq-mail" href="mailto:hello@zaynco.com">
              <Mail size={16} aria-hidden="true" /> hello@zaynco.com
            </a>
          </div>
          <Accordion.Root
            ref={entranceRef}
            type="single"
            collapsible
            defaultValue="0"
            className="home-principles products-faq-list"
          >
            {(content?.faq ?? DEFAULT_FAQ).map(({ q, a }, index) => (
              <Accordion.Item key={index} value={String(index)} className="home-principle">
                <Accordion.Header asChild>
                  <h3>
                    <Accordion.Trigger className="home-principle-trigger">
                      <span>{q}</span>
                      <span className="home-principle-icon" aria-hidden="true" />
                    </Accordion.Trigger>
                  </h3>
                </Accordion.Header>
                <Accordion.Content className="home-principle-content">
                  <div
                    className="products-copy products-faq-answer"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(a) }}
                  />
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </section>
    </div>
  );
}
