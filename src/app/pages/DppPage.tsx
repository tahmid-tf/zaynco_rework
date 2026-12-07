import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, RefCallback } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  ClipboardCheck,
  Copy,
  Database,
  Factory,
  Layers,
  Lock,
  Mail,
  Minus,
  Plus,
  Route,
  ScanLine,
  ShieldCheck,
  Sprout,
  TrendingUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { SEO } from '../components/seo/SEO';
import { useLeadDrawer } from '../components/LeadDrawer';
import { useEntrances } from '../lib/pageMotion';
import stepGatherImg from '../../assets/dpp/saga-step-gather.webp';
import stepValidateImg from '../../assets/dpp/saga-step-validate.webp';
import stepGenerateImg from '../../assets/dpp/saga-step-generate.webp';
import stepDeliverImg from '../../assets/dpp/saga-step-deliver.webp';
import dataSchemaImg from '../../assets/dpp/saga-data-schema.webp';
import auditLogsImg from '../../assets/dpp/saga-audit-logs.webp';
import psqrLogo from '../../assets/dpp/psqr-logo.svg';
import './DppPage.css';

/*
 * /services/dpp: Zaynco's page for Saga DPP, the Digital Product Passport platform by PSQR
 * that Zaynco represents. Section order and facts follow sagadpp.eu; the copy is Zaynco's own.
 * Content is static for now and moves to the CMS later.
 */

export const LEAD_SERVICE = 'DPP Europe';
export const ZAYNCO_EMAIL = 'hello@zaynco.com';
const DEMO_PASSPORT_URL = 'https://id.demo.sagadpp.eu/p/01/04012345000153/10/PO-2026-001';

const HERO_POINTS = [
  'Runs without an in-house tech team',
  'Suppliers enter their own data',
  'Hosting for the whole product lifetime',
];

const CHALLENGES = [
  { label: 'Collecting data', value: 31 },
  { label: 'Technical requirements', value: 25 },
  { label: 'Technology constraints', value: 14 },
  { label: 'Cross-functional alignment', value: 14 },
  { label: 'Budget constraints', value: 11 },
];

const PROBLEMS = [
  {
    title: 'Scattered across tools',
    text: 'Spreadsheets, PLM exports, supplier emails and care label files each hold one fragment of the picture.',
  },
  {
    title: 'Requirements still moving',
    text: 'With the rules still being finalised, teams put off decisions about their product data.',
  },
  {
    title: 'Every supplier, a different format',
    text: 'Templates differ from one supplier to the next, so someone ends up reconciling them by hand.',
  },
];

const BENEFITS = [
  {
    icon: Sprout,
    title: 'Start small, scale later',
    text: 'Launch with a single product group and add the rest of your range when you are ready.',
  },
  {
    icon: Layers,
    title: 'Grows with the regulation',
    text: 'Begin with the core data points and add new ones as requirements firm up, with no rebuild.',
  },
  {
    icon: CalendarClock,
    title: 'No IT project',
    text: 'A light implementation that goes live in days and needs no technical team.',
  },
  {
    icon: Users,
    title: 'Supplier self-service',
    text: 'Suppliers get secure, direct access instead of emailed spreadsheets, and see only their own records.',
  },
  {
    icon: ClipboardCheck,
    title: 'Automatic validation',
    text: 'Missing or badly formatted data is caught and corrected before it becomes a compliance gap.',
  },
  {
    icon: Lock,
    title: 'Your data stays yours',
    text: 'An immutable audit trail, with EC-standard hosting for the product’s entire lifetime.',
  },
];

type StepId = 'gather' | 'validate' | 'generate' | 'deliver';

const STEPS: {
  id: StepId;
  name: string;
  title: string;
  text: string;
  points: string[];
}[] = [
  {
    id: 'gather',
    name: 'Gather',
    title: 'Bring the data together',
    text: 'Ready-made templates make it easy for every supplier to submit consistent data.',
    points: [
      'SKU, batch and item-level records side by side in one data model',
      'Templates tailored to each supplier and partner',
      'Connects to your PIM, ERP or PLM',
    ],
  },
  {
    id: 'validate',
    name: 'Ingest & validate',
    title: 'Catch problems before they become gaps',
    text: 'Upload files or connect your ERP or PLM. Errors and missing fields are flagged automatically.',
    points: [
      'Data quality is checked, with missing fields highlighted per passport',
      'Suppliers fix their own data and only see their own POs and products',
      'Multi-tier access gives every supplier and colleague the right permissions',
    ],
  },
  {
    id: 'generate',
    name: 'Generate',
    title: 'Passports and QR codes, ready to go',
    text: 'QR codes and passports are created instantly, ready to print or publish.',
    points: [
      'Granularity set per product category, such as materials per SKU and chemicals per batch',
      'QR codes assigned at style, batch, SKU or individual item level',
      'Each passport can go live as soon as its data is complete',
    ],
  },
  {
    id: 'deliver',
    name: 'Deliver',
    title: 'Labels, consumer passport and registry',
    text: 'Everything the regulation asks for, delivered from the same data.',
    points: [
      'Compliant product labels',
      'A branded passport for consumers',
      'Registration in the EC DPP Registry',
    ],
  },
];

const PLATFORM = [
  {
    label: 'Manage',
    title: 'Keep every passport current',
    points: [
      'Update and enrich product data at any time. Changes after publication are tracked, with full version history.',
      'Secure multi-tier access, with precise editing and viewing rights for suppliers and internal teams.',
      'Dashboards that show publication status and key metrics.',
    ],
  },
  {
    label: 'Optional module',
    title: 'Labels Manager',
    points: [
      'Share passport data directly with your label suppliers',
      'Design custom labels in the built-in editor',
      'Apply templates at style, batch or SKU level',
      'Combine data carriers: QR, Data Matrix, RFID, NFC and more',
    ],
  },
  {
    label: 'Architecture',
    title: 'Compliant by design',
    points: [
      'Hosting for the full product lifetime',
      'Backups pushed to a third-party service provider',
      'Sharing with the EC DPP Registry and web portal',
      'Designed and built to EC standards',
    ],
  },
];

const REGULATIONS = [
  'Digital Product Passport Regulation',
  'EU Batteries Regulation',
  'Ecodesign for Sustainable Products Regulation (ESPR)',
  'CEN-CENELEC JTC 24',
];

const STANDARDS = [
  'EN 18216',
  'EN 18219',
  'EN 18220',
  'EN 18221',
  'EN 18222',
  'EN 18223',
  'EN 18239',
  'EN 18246',
];

const CUSTOMERS = [
  { name: 'ELKA Rainwear', sector: 'Rainwear' },
  { name: 'Safiyaa', sector: 'Demi-couture' },
  { name: 'Mason Pearson', sector: 'Hairbrushes' },
];

const PARTNERS = [
  'Jointak',
  'Kolla',
  'Andersen & Stender',
  'GS1 Denmark',
  'Pufin ID',
  'Consid',
  'Zaynco',
];

const SCAN_COUNTRIES = [
  { country: 'Germany', share: 31 },
  { country: 'France', share: 22 },
  { country: 'Netherlands', share: 15 },
  { country: 'Denmark', share: 11 },
  { country: 'Sweden', share: 9 },
];

const ADVANTAGES = [
  {
    icon: ScanLine,
    title: 'Consumer engagement and trust',
    text: 'Make the mandatory QR code a branded touchpoint for origin and care information.',
  },
  {
    icon: Route,
    title: 'End-to-end traceability',
    text: 'Real-time visibility across suppliers, down to raw materials and factory sites.',
  },
  {
    icon: Database,
    title: 'Standardised event data',
    text: 'Immutable, EPCIS-based event records keep your product claims audit-ready.',
  },
  {
    icon: Factory,
    title: 'Production and quality control',
    text: 'Track material use, log time and run automated QC checks before dispatch.',
  },
];

export const PRICING = [
  { tier: 'S', range: '1 – 1,000', price: '€200' },
  { tier: 'M', range: '1,001 – 2,500', price: '€400' },
  { tier: 'L', range: '2,501 – 5,000', price: '€750' },
  { tier: 'XL', range: '5,001 – 10,000', price: '€1,000' },
  { tier: 'Enterprise', range: '10,000+', price: null },
];

/* A decorative QR-style pattern: three finder squares and a fixed scatter of modules. */
const QR_SIZE = 25;
const QR_MODULES = (() => {
  let seed = 20260;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= QR_SIZE - 8 && y < 8) || (x < 8 && y >= QR_SIZE - 8);
  const cells: [number, number][] = [];
  for (let y = 0; y < QR_SIZE; y++) {
    for (let x = 0; x < QR_SIZE; x++) {
      if (!inFinder(x, y) && random() > 0.52) cells.push([x, y]);
    }
  }
  return cells;
})();

function QrPattern() {
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" />
      <rect x={x + 1} y={y + 1} width="5" height="5" className="dpp-qr-gap" />
      <rect x={x + 2} y={y + 2} width="3" height="3" />
    </g>
  );
  return (
    <svg className="dpp-qr" viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} aria-hidden="true">
      {finder(0, 0)}
      {finder(QR_SIZE - 7, 0)}
      {finder(0, QR_SIZE - 7)}
      {QR_MODULES.map(([x, y]) => (
        <rect key={`${x}.${y}`} x={x} y={y} width="1" height="1" />
      ))}
    </svg>
  );
}

function HeroVisual() {
  return (
    <div className="dpp-hero-visual" aria-hidden="true">
      <div className="dpp-qr-card">
        <QrPattern />
        <span>Scan to open the passport</span>
      </div>
      <div className="dpp-phone">
        <div className="dpp-phone-screen">
          <div className="dpp-phone-top">
            <span>Digital Product Passport</span>
            <span className="dpp-phone-lang">EN</span>
          </div>
          <div className="dpp-phone-product">
            <svg viewBox="0 0 64 64" className="dpp-phone-shirt">
              <path d="M22 8 12 13 4 26l9 5 3-5v30h32V26l3 5 9-5-8-13-10-5c-1 4-5 7-10 7s-9-3-10-7Z" />
            </svg>
          </div>
          <strong className="dpp-phone-title">Organic cotton T-shirt</strong>
          <span className="dpp-phone-batch">Batch PO-2026-001</span>
          <dl className="dpp-phone-facts">
            <div>
              <dt>Fibre</dt>
              <dd>100% organic cotton</dd>
            </div>
            <div>
              <dt>Made in</dt>
              <dd>Bangladesh</dd>
            </div>
            <div>
              <dt>Care</dt>
              <dd>Wash at 30°C</dd>
            </div>
            <div>
              <dt>End of life</dt>
              <dd>Textile recycling</dd>
            </div>
          </dl>
          <span className="dpp-phone-verified">
            <BadgeCheck size={13} /> Verified passport
          </span>
        </div>
      </div>
    </div>
  );
}

/* Screens from the Saga DPP app for the four "How it works" steps. */
const STEP_SCREENS: Record<StepId, { src: string; alt: string; width: number; height: number }> = {
  gather: {
    src: stepGatherImg,
    alt: 'Saga DPP Upload Data screen, with a file drop area and the upload history of supplier and PO files',
    width: 1400,
    height: 974,
  },
  validate: {
    src: stepValidateImg,
    alt: 'Saga DPP purchase order screen listing products with Published, Ready and Incomplete passport statuses',
    width: 1400,
    height: 974,
  },
  generate: {
    src: stepGenerateImg,
    alt: 'Saga DPP passport screen for a T-shirt batch, showing the passport header, product information and its QR code link',
    width: 1400,
    height: 920,
  },
  deliver: {
    src: stepDeliverImg,
    alt: 'The published Digital Product Passport for a T-shirt as a shopper sees it on a phone',
    width: 700,
    height: 1372,
  },
};

function StepWindow({ step }: { step: StepId }) {
  const screen = STEP_SCREENS[step];
  if (step === 'deliver') {
    return (
      <div className="dpp-shot dpp-shot-phone">
        <img src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} />
      </div>
    );
  }
  return (
    <div className="dpp-window dpp-shot">
      <div className="dpp-window-bar" aria-hidden="true">
        <span />
        <span />
        <span />
        <em>Saga DPP</em>
      </div>
      <img src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} />
    </div>
  );
}

function StepTabs() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    };
    let next: number | undefined;
    if (event.key in keys) next = (active + keys[event.key] + STEPS.length) % STEPS.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = STEPS.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const step = STEPS[active];
  return (
    <div className="dpp-steps">
      <div className="dpp-step-tabs" role="tablist" aria-label="How Saga DPP works">
        {STEPS.map((item, index) => (
          <button
            key={item.id}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${baseId}-panel`}
            tabIndex={index === active ? 0 : -1}
            className="dpp-step-tab"
            onClick={() => setActive(index)}
            onKeyDown={onKeyDown}
          >
            <span>Step {index + 1}</span>
            {item.name}
          </button>
        ))}
      </div>
      <div
        key={step.id}
        className="dpp-step-panel"
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${active}`}
      >
        <div className="dpp-step-copy">
          <h3>{step.title}</h3>
          <p>{step.text}</p>
          <ul className="dpp-checks" role="list">
            {step.points.map((point) => (
              <li key={point}>
                <Check size={16} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <StepWindow step={step.id} />
      </div>
    </div>
  );
}

function PlatformAccordion() {
  const [open, setOpen] = useState(0);
  const baseId = useId();
  return (
    <div className="dpp-accordion">
      {PLATFORM.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={item.title} className={'dpp-accordion-item' + (isOpen ? ' is-open' : '')}>
            <h3>
              <button
                type="button"
                id={`${baseId}-button-${index}`}
                aria-expanded={isOpen}
                aria-controls={`${baseId}-panel-${index}`}
                onClick={() => setOpen(isOpen ? -1 : index)}
              >
                <span className="dpp-accordion-label">{item.label}</span>
                <span className="dpp-accordion-title">{item.title}</span>
                <span className="dpp-accordion-icon" aria-hidden="true">
                  {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                </span>
              </button>
            </h3>
            <div
              className="dpp-accordion-panel"
              id={`${baseId}-panel-${index}`}
              role="region"
              aria-labelledby={`${baseId}-button-${index}`}
              hidden={!isOpen}
            >
              <ul className="dpp-checks" role="list">
                {item.points.map((point) => (
                  <li key={point}>
                    <Check size={16} aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = 'mailto:' + email;
    }
  };
  return (
    <div className="dpp-email">
      <a href={'mailto:' + email}>
        <Mail size={16} aria-hidden="true" />
        {email}
      </a>
      <button type="button" onClick={copy} className="dpp-email-copy">
        {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy email'}
      </button>
      <span className="sr-only" role="status">
        {copied ? 'Email address copied' : ''}
      </span>
    </div>
  );
}

/* "Open a live demo passport": shows Saga's public demo passport in a phone frame on this page. */
function DemoPassport() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const titleId = useId();

  const show = () => {
    setLoaded(false);
    setOpen(true);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  // Keep the page behind the dialog still while it is open.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <button type="button" className="dpp-demo-link" aria-haspopup="dialog" onClick={show}>
        Open a live demo passport <ArrowRight size={15} aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        className="dpp-passport-dialog"
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // A click on the dimmed backdrop lands on the dialog element itself.
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="dpp-passport-head">
          <div>
            <p id={titleId}>Live demo passport</p>
            <span>A sample T-shirt, as a shopper sees it after scanning the QR code</span>
          </div>
          <button
            type="button"
            className="dpp-passport-close"
            onClick={close}
            aria-label="Close demo passport"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="dpp-passport-phone">
          {!loaded && (
            <span className="dpp-passport-loading" aria-hidden="true">
              Loading passport…
            </span>
          )}
          {open && (
            <iframe
              src={DEMO_PASSPORT_URL}
              title="Saga DPP demo passport for a sample T-shirt"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin"
              onLoad={() => setLoaded(true)}
            />
          )}
        </div>
      </dialog>
    </>
  );
}

/* The five Saga DPP plans, shared with /services/dpp/pricing. */
export function PlanCards({ entranceRef }: { entranceRef: RefCallback<HTMLElement> }) {
  return (
    <ul className="dpp-pricing" role="list">
      {PRICING.map((plan, index) => (
        <li
          key={plan.tier}
          ref={entranceRef}
          className={'home-feature-card home-rounded dpp-reveal' + (index === 0 ? ' is-start' : '')}
        >
          {index === 0 && <span className="dpp-pricing-flag">Start here</span>}
          <span className="dpp-pricing-tier">{plan.tier}</span>
          <span className="dpp-card-label">New DPPs per year</span>
          <span className="dpp-pricing-range">{plan.range}</span>
          <span className="dpp-pricing-price">
            {plan.price ? (
              <>
                {plan.price}
                <small>per month</small>
              </>
            ) : (
              'Let’s talk'
            )}
          </span>
          <span className="dpp-pricing-plan">
            {plan.price ? 'Core DPP' : 'Custom development possible'}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function DppPage() {
  const entranceRef = useEntrances();
  const { openLeadDrawer } = useLeadDrawer();
  const bookDemo = () => openLeadDrawer(LEAD_SERVICE);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Saga DPP – Digital Product Passports',
    serviceType: 'Digital Product Passport software',
    description:
      'Saga DPP by PSQR, represented by Zaynco: supplier data collection, validation and compliant QR codes, labels and Digital Product Passports for textile brands.',
    provider: { '@type': 'Organization', name: 'Zaynco Solution', url: 'https://zaynco.com' },
    brand: { '@type': 'Brand', name: 'Saga DPP' },
    offers: PRICING.filter((plan) => plan.price).map((plan) => ({
      '@type': 'Offer',
      name: `Core DPP ${plan.tier}`,
      price: plan.price!.replace(/[^\d]/g, ''),
      priceCurrency: 'EUR',
      description: `${plan.range} new DPPs per year, billed monthly`,
    })),
  };

  return (
    <div className="zayn-services zayn-dpp">
      <SEO
        title="Saga DPP: Digital Product Passports for Textiles"
        description="Saga DPP by PSQR, represented by Zaynco. Collect supplier data, catch gaps automatically and publish compliant QR codes, labels and Digital Product Passports. Live in days, from €200 a month."
        schema={schema}
        canonicalPath="/services/dpp"
      />

      {/* Hero */}
      <header className="dpp-hero">
        <div className="home-wrap dpp-hero-inner">
          <div className="dpp-hero-copy">
            <p className="home-kicker">Digital Product Passports for textiles</p>
            <h1>
              Digital Product Passports, <span>no IT overhaul required.</span>
            </h1>
            <p className="dpp-hero-lead">
              Saga DPP gathers product data from your suppliers, points out what is missing, and
              turns it into compliant QR codes, labels and passports. Made for textile and apparel
              brands, running within days, from €200 a month.
            </p>
            <div className="home-actions">
              <button type="button" className="home-button home-button-accent" onClick={bookDemo}>
                Book a demo{' '}
                <ArrowRight size={17} className="home-action-arrow" aria-hidden="true" />
              </button>
              <a href="#pricing" className="home-button home-button-outline">
                See pricing
              </a>
            </div>
            <ul className="dpp-hero-points" role="list">
              {HERO_POINTS.map((point) => (
                <li key={point}>
                  <Check size={15} aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <p className="dpp-hero-partner">
              <ShieldCheck size={16} aria-hidden="true" />
              Represented in Bangladesh by Zaynco, an official PSQR partner
            </p>
          </div>
          <div className="dpp-hero-media">
            <HeroVisual />
            <DemoPassport />
            <p className="dpp-powered">
              <span className="dpp-powered-label">Powered by</span>
              <img src={psqrLogo} alt="PSQR" width={112} height={40} className="dpp-hero-logo" />
            </p>
          </div>
        </div>
      </header>

      {/* Why PSQR */}
      <section className="home-section dpp-section" id="why-psqr" aria-labelledby="dpp-why-psqr">
        <div className="home-wrap dpp-split">
          <div ref={entranceRef} className="dpp-reveal">
            <p className="home-kicker">Why PSQR</p>
            <h2 id="dpp-why-psqr">
              Proven traceability, <span>shaped for textiles.</span>
            </h2>
            <p className="dpp-lead">
              Saga DPP is built on PSQR’s Saga, a traceability and compliance platform, and adapted
              for companies covered by the EU Digital Product Passport rules.
            </p>
            <p className="dpp-lead">
              PSQR runs the platform and keeps it updated, so it moves with each new EU requirement.
            </p>
          </div>
          <div ref={entranceRef} className="home-feature-card home-rounded dpp-card dpp-reveal">
            <h3>What brands asked for</h3>
            <p>
              When brands described their biggest DPP worries, two kept coming back. Saga DPP is
              designed around both.
            </p>
            <ul className="dpp-concerns" role="list">
              <li>
                <strong>Getting product data into shape.</strong> Supplier templates, automatic
                checks and a single source of truth.
              </li>
              <li>
                <strong>Keeping cost and effort low.</strong> Delivered as SaaS, with no large IT
                project and no infrastructure of your own to run.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* The problem */}
      <section
        className="home-section home-surface-alt dpp-section"
        id="problem"
        aria-labelledby="dpp-problem"
      >
        <div className="home-wrap dpp-split">
          <div ref={entranceRef} className="dpp-reveal">
            <p className="home-kicker">The problem</p>
            <h2 id="dpp-problem">
              The data you need already exists. <span>It is just spread everywhere.</span>
            </h2>
            <ul className="dpp-problems" role="list">
              {PROBLEMS.map((problem) => (
                <li key={problem.title}>
                  <h3>{problem.title}</h3>
                  <p>{problem.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <figure
            ref={entranceRef}
            className="home-feature-card home-rounded dpp-card dpp-chart dpp-reveal"
          >
            <figcaption className="dpp-card-label">
              Top DPP challenges reported by companies
            </figcaption>
            <ul role="list">
              {CHALLENGES.map((item, index) => (
                <li key={item.label} className={index < 2 ? 'is-top' : undefined}>
                  <span className="dpp-chart-label">{item.label}</span>
                  <span className="dpp-chart-value">{item.value}%</span>
                  <span className="dpp-chart-track" aria-hidden="true">
                    <span style={{ width: `${(item.value / 31) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
            <p className="dpp-chart-source">Source: KPMG, 2026 DPP Readiness Report</p>
            <p className="dpp-chart-note">
              Saga DPP targets the top two: consistent supplier templates for data collection, and a
              platform your team runs without engineers.
            </p>
          </figure>
        </div>
      </section>

      {/* Why Saga DPP */}
      <section className="home-section dpp-section" id="why" aria-labelledby="dpp-why">
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head dpp-reveal">
            <div>
              <p className="home-kicker">Why Saga DPP</p>
              <h2 id="dpp-why">
                From supplier data to <span>published passport,</span> in one platform.
              </h2>
            </div>
            <p>
              Start with what you need today and grow into the rest, with your product data covered
              and ready for audit.
            </p>
          </div>
          <ul className="dpp-benefits" role="list">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                ref={entranceRef}
                className="home-feature-card home-rounded dpp-reveal"
              >
                <span className="home-icon-tile dpp-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section
        className="home-section home-surface-alt dpp-section"
        id="how"
        aria-labelledby="dpp-how"
      >
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head dpp-reveal">
            <div>
              <p className="home-kicker">How it works</p>
              <h2 id="dpp-how">
                Compliant passports in <span>four steps.</span>
              </h2>
            </div>
            <p>
              Build, manage, host and deliver Digital Product Passports across your whole range.
            </p>
          </div>
          <div ref={entranceRef} className="dpp-reveal">
            <StepTabs />
          </div>
        </div>
      </section>

      {/* The platform */}
      <section className="home-section dpp-section" id="platform" aria-labelledby="dpp-platform">
        <div className="home-wrap">
          <div className="dpp-split dpp-split-top">
            <div ref={entranceRef} className="dpp-reveal">
              <p className="home-kicker">The platform</p>
              <h2 id="dpp-platform">
                What happens <span>after you publish.</span>
              </h2>
              <p className="dpp-lead">
                Passports stay current, labels stay in sync, and hosting follows EC standards for
                the whole life of the product.
              </p>
            </div>
            <div ref={entranceRef} className="dpp-reveal">
              <PlatformAccordion />
            </div>
          </div>

          <div
            ref={entranceRef}
            className="home-feature-card home-rounded dpp-standards dpp-reveal"
          >
            <div>
              <p className="dpp-card-label">Designed in line with</p>
              <ul className="dpp-pills" role="list">
                {REGULATIONS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="dpp-card-label">Built to comply with DPP standards</p>
              <ul className="dpp-pills dpp-pills-grid" role="list">
                {STANDARDS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <ul className="dpp-notes" role="list">
            <li ref={entranceRef} className="dpp-reveal">
              <div className="dpp-note-copy">
                <Layers size={20} aria-hidden="true" />
                <p>
                  <strong>Your data model, your rules.</strong> Set attributes, required fields,
                  visibility and validation once.
                </p>
              </div>
              <div className="dpp-note-shot">
                <img
                  src={dataSchemaImg}
                  alt="Saga DPP Data Schema screen listing passport attributes with their type, source, visibility, required flag and validations"
                  width={1400}
                  height={974}
                  loading="lazy"
                />
              </div>
            </li>
            <li ref={entranceRef} className="dpp-reveal">
              <div className="dpp-note-copy">
                <ShieldCheck size={20} aria-hidden="true" />
                <p>
                  <strong>A complete audit trail.</strong> Every upload, change and publication is
                  logged.
                </p>
              </div>
              <div className="dpp-note-shot">
                <img
                  src={auditLogsImg}
                  alt="Saga DPP Audit Logs screen listing each product update, DPP publication and data import with time, user and description"
                  width={1400}
                  height={974}
                  loading="lazy"
                />
              </div>
            </li>
          </ul>
        </div>
      </section>

      {/* Proven at scale + partners */}
      <section className="dpp-band" id="customers" aria-labelledby="dpp-customers">
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head dpp-reveal">
            <div>
              <p className="home-kicker">Proven at scale</p>
              <h2 id="dpp-customers">
                Already trusted by <span>established brands.</span>
              </h2>
            </div>
            <p>
              Brands use PSQR’s Saga to turn scattered supplier and care label data into one
              scalable source of truth, and to prepare for full DPP compliance.
            </p>
          </div>
          <ul className="dpp-customers" role="list">
            {CUSTOMERS.map((customer) => (
              <li key={customer.name} ref={entranceRef} className="dpp-reveal">
                <span className="dpp-customer-name">{customer.name}</span>
                <span className="dpp-customer-sector">{customer.sector}</span>
              </li>
            ))}
          </ul>

          <div ref={entranceRef} className="dpp-partners dpp-reveal" id="partners">
            <p className="dpp-card-label">Partners across the DPP ecosystem</p>
            <ul role="list">
              {PARTNERS.map((partner) => (
                <li key={partner} className={partner === 'Zaynco' ? 'is-zaynco' : undefined}>
                  {partner}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Beyond compliance */}
      <section className="home-section dpp-section" id="beyond" aria-labelledby="dpp-beyond">
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head dpp-reveal">
            <div>
              <p className="home-kicker">Beyond compliance</p>
              <h2 id="dpp-beyond">
                Turn compliance into a <span>lasting commercial edge.</span>
              </h2>
            </div>
            <p>
              The data that satisfies the regulation also gives you operational clarity and a direct
              line to everyone who scans your products.
            </p>
          </div>
          <div className="dpp-beyond">
            <figure
              ref={entranceRef}
              className="home-feature-card home-rounded dpp-analytics dpp-reveal"
            >
              <div className="dpp-analytics-top">
                <span>Saga DPP</span>
                <span>Example brand</span>
              </div>
              <figcaption>Consumer scan analytics</figcaption>
              <p className="dpp-analytics-total">
                12,480 <span>scans in the last 30 days</span>
              </p>
              <ul role="list">
                {SCAN_COUNTRIES.map((item) => (
                  <li key={item.country}>
                    <span>{item.country}</span>
                    <span className="dpp-chart-track" aria-hidden="true">
                      <span style={{ width: `${(item.share / 31) * 100}%` }} />
                    </span>
                    <span>{item.share}%</span>
                  </li>
                ))}
              </ul>
              <p className="dpp-chart-source">
                Most opened section: fibre composition. Example data.
              </p>
            </figure>
            <ul className="dpp-advantages" role="list">
              {ADVANTAGES.map(({ icon: Icon, title, text }) => (
                <li key={title} ref={entranceRef} className="dpp-reveal">
                  <span className="home-icon-tile dpp-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section
        className="home-section home-surface-alt dpp-section"
        id="pricing"
        aria-labelledby="dpp-pricing"
      >
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head dpp-reveal">
            <div>
              <p className="home-kicker">Pricing</p>
              <h2 id="dpp-pricing">
                Get started from <span>€200 a month.</span>
              </h2>
            </div>
            <p>
              Priced by the number of new passports (SKUs) you create each year, with hosting for
              the product’s lifetime included.
            </p>
          </div>
          <PlanCards entranceRef={entranceRef} />
          <p ref={entranceRef} className="dpp-pricing-note dpp-reveal">
            Your price never stacks. The yearly limit resets, so adding 1,000 passports in year one
            and another 1,000 in year two still costs €200 a month. Every published passport is
            archived at no extra cost.{' '}
            <Link to="/services/dpp/pricing">
              Compare all features <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      {/* Get started */}
      <section className="home-section dpp-section" id="demo" aria-labelledby="dpp-demo">
        <div className="home-wrap dpp-split">
          <div ref={entranceRef} className="dpp-reveal">
            <p className="home-kicker">Let’s get started</p>
            <h2 id="dpp-demo">
              See your first passport <span>live within weeks.</span>
            </h2>
            <p className="dpp-lead">
              No heavy IT project and no guesswork about the regulation. A simple, scalable route to
              compliance that keeps up as the rules change.
            </p>
            <ul className="dpp-options" role="list">
              <li>
                <h3>Book a product demo</h3>
                <p>See supplier access, data management and live passports in action.</p>
              </li>
              <li>
                <h3>Launch your first styles in a week</h3>
                <p>Start with a few key styles and expand at your own pace.</p>
              </li>
            </ul>
          </div>
          <div
            ref={entranceRef}
            className="home-feature-card home-rounded dpp-card dpp-contact dpp-reveal"
          >
            <h3>Talk to Zaynco</h3>
            <p>
              Zaynco is PSQR’s partner in Bangladesh. Ask us how Saga DPP fits your brand or
              factory, or book a 30-minute demo.
            </p>
            <CopyEmail email={ZAYNCO_EMAIL} />
            <button type="button" className="home-button home-button-accent" onClick={bookDemo}>
              Book a 30-minute demo
              <ArrowRight size={17} className="home-action-arrow" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
