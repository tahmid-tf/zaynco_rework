import { ArrowLeft, ArrowRight, Check, Minus } from 'lucide-react';
import { Link } from 'react-router';
import { SEO } from '../components/seo/SEO';
import { useLeadDrawer } from '../components/LeadDrawer';
import { useEntrances } from '../lib/pageMotion';
import { LEAD_SERVICE, PlanCards, PRICING, ZAYNCO_EMAIL } from './DppPage';
import './DppPage.css';
import './DppPricingPage.css';

/*
 * /services/dpp/pricing: the full Saga DPP feature comparison, from sagadpp.eu/pricing.
 * Core DPP covers plans S to XL; Enterprise is the 10,000+ plan.
 */

/* true = included, false = not included, a string = included on other terms. */
type Cell = boolean | string;

type FeatureGroup = {
  area: string;
  note?: string;
  rows: [feature: string, core: Cell, enterprise: Cell][];
};

const ONE_TIME_FEE = 'One-time fee';

const FEATURE_GROUPS: FeatureGroup[] = [
  {
    area: 'Core compliance support',
    rows: [
      ['EU DPP Delegated Acts, as they are published', true, true],
      ['AGEC', true, false],
      [
        'DPP standards: EN 18216, EN 18219, EN 18220, EN 18221, EN 18222, EN 18223, EN 18239, EN 18246',
        true,
        true,
      ],
    ],
  },
  {
    area: 'DPP data management',
    rows: [
      ['Master data (CSV import)', true, true],
      ['Order info (CSV import)', true, true],
      ['Custom data elements', true, true],
      ['Industry-specific data schemas', true, true],
      ['Data upload templates (XLS)', true, false],
      ['Upload files (photos, PDFs and more)', true, false],
      ['Integrations (ERP, PIM, WMS and more)', true, true],
      ['Data import from third-party systems, such as LCA data', true, true],
    ],
  },
  {
    area: 'Granularity levels',
    rows: [
      ['Style', true, true],
      ['Batch', true, true],
      ['SKU', true, true],
      ['Item', true, true],
    ],
  },
  {
    area: 'DPP creation & management',
    rows: [
      ['QR code generation', true, true],
      ['Generic DPP front page', true, true],
      ['Branded DPP front page (brand name and logo)', true, true],
      ['EU-defined DPP front page, once defined', true, true],
      ['Third-party DPP front page (via API)', true, true],
    ],
  },
  {
    area: 'Supplier management',
    rows: [
      ['Supplier access to relevant data', true, true],
      ['Supplier-specific data templates', true, true],
      ['Map supplier relations', true, true],
      ['Certificate management', true, true],
    ],
  },
  {
    area: 'Integrations',
    rows: [
      ['Integrate with ERP systems', ONE_TIME_FEE, true],
      ['Integrate with PIM systems', ONE_TIME_FEE, true],
      ['Integrate with PLM systems', ONE_TIME_FEE, true],
      ['Custom integrations', ONE_TIME_FEE, true],
    ],
  },
  {
    area: 'Data sharing',
    rows: [
      ['Register DPPs in the EU DPP Registry', true, true],
      ['CSV file download', true, true],
      ['Expose data via APIs', true, true],
      ['Push product data to retailers', true, true],
      ['LCA data report and export for B2B customers', true, true],
      ['DPP backup service', true, true],
      ['Push to third-party backup service providers', true, true],
    ],
  },
  {
    area: 'Reporting & dashboards',
    rows: [
      ['DPP management dashboard', true, true],
      ['Scanning insights dashboard', true, true],
      ['Custom reports and dashboards', true, true],
    ],
  },
  {
    area: 'Labels Manager',
    note: 'Add-on',
    rows: [
      ['Define label information', true, true],
      ['Product-specific label templates', true, true],
      ['Send to label printer', true, true],
      ['Integration with label providers’ systems', true, true],
    ],
  },
  {
    area: 'Aftermarket & re-commerce',
    rows: [
      ['Aftermarket service and repair', false, true],
      ['Reuse, repair and resell', false, true],
      ['Push data to secondary markets, such as Facebook or DBA', false, true],
      ['Connect with second-hand customers', false, true],
    ],
  },
  {
    area: 'Hosting & data migration',
    rows: [
      ['Hosting DPP data for the product’s lifetime', true, true],
      ['Export all DPP data to a third party', true, true],
      ['Cloud hosting', true, true],
      ['On-premise hosting', false, true],
    ],
  },
];

type SuiteItem = { name: string; items?: string[] };

const ENTERPRISE_SUITE: { area: string; items: SuiteItem[] }[] = [
  {
    area: 'Traceability',
    items: [
      { name: 'Track shipments and control the route to market' },
      { name: 'Alerts and confirmations' },
      { name: 'Product diversion' },
      { name: 'Product recalls and reports' },
    ],
  },
  {
    area: 'Production control',
    items: [
      {
        name: 'Time tracking',
        items: [
          'Employees: check-in, check-out and breaks',
          'Time per production step',
          'Time analysis dashboards',
          'Intercompany invoicing',
        ],
      },
      {
        name: 'Workflow tracking',
        items: [
          'Register critical workflow steps',
          'Document and link lab testing and verification',
        ],
      },
      { name: 'Raw material and batch control' },
      { name: 'Product tracking' },
      { name: 'Sketch approval' },
      { name: 'Product development tracking (samples)' },
      { name: 'Waste minimisation' },
    ],
  },
  {
    area: 'Inventory management',
    items: [
      {
        name: 'Lead time and stock analysis',
        items: [
          'Lead time between two actions',
          'Lead time between two scans',
          'Old stock that hasn’t moved',
          'Raw material increase and decrease',
        ],
      },
      { name: 'Outbound shipments' },
      { name: 'Wholesale order tracking' },
      { name: 'Return handling' },
    ],
  },
];

function CellValue({ value }: { value: Cell }) {
  if (value === true) {
    return (
      <span className="dpp-compare-yes">
        <Check size={14} aria-hidden="true" />
        <span className="sr-only">Included</span>
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="dpp-compare-no">
        <Minus size={14} aria-hidden="true" />
        <span className="sr-only">Not included</span>
      </span>
    );
  }
  return <span className="dpp-compare-text">{value}</span>;
}

export function DppPricingPage() {
  const entranceRef = useEntrances();
  const { openLeadDrawer } = useLeadDrawer();
  const bookDemo = () => openLeadDrawer(LEAD_SERVICE);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Saga DPP',
    description:
      'Digital Product Passport software by PSQR for textile brands, represented by Zaynco. Priced by new DPPs per year.',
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
        title="Saga DPP Pricing and Feature Comparison"
        description="Saga DPP plans from €200 a month, priced by new Digital Product Passports per year. Compare every Core DPP and Enterprise feature, from supplier data to EU DPP Registry sharing."
        schema={schema}
        canonicalPath="/services/dpp/pricing"
      />

      <header className="dpp-hero dpp-subhero">
        <div className="home-wrap dpp-subhero-inner">
          <Link to="/services/dpp" className="dpp-back">
            <ArrowLeft size={15} aria-hidden="true" /> Saga DPP
          </Link>
          <p className="home-kicker">Pricing</p>
          <h1>
            Get started from <span>€200 a month.</span>
          </h1>
          <p className="dpp-hero-lead">
            You pay for the number of new passports (SKUs) you create each year, not for the size of
            the project. Hosting for each product’s lifetime is always included.
          </p>
          <div className="home-actions">
            <button type="button" className="home-button home-button-accent" onClick={bookDemo}>
              Book a demo <ArrowRight size={17} className="home-action-arrow" aria-hidden="true" />
            </button>
            <a href="#compare" className="home-button home-button-outline">
              Compare features
            </a>
          </div>
        </div>
      </header>

      <section className="home-section dpp-section" aria-label="Plans">
        <div className="home-wrap">
          <PlanCards entranceRef={entranceRef} />
          <p ref={entranceRef} className="dpp-pricing-note dpp-reveal">
            <strong>Your price never stacks.</strong> The yearly limit resets, so adding 1,000
            passports in year one and another 1,000 in year two still costs €200 a month. Every
            published passport is archived at no extra cost.
          </p>
        </div>
      </section>

      <section
        className="home-section home-surface-alt dpp-section"
        id="compare"
        aria-labelledby="dpp-compare"
      >
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head dpp-reveal">
            <div>
              <p className="home-kicker">Compare features</p>
              <h2 id="dpp-compare">
                One platform for <span>DPP compliance.</span>
              </h2>
            </div>
            <p>
              Plans S to XL all include Core DPP. Enterprise adds aftermarket tools, on-premise
              hosting and custom development.
            </p>
          </div>

          <div ref={entranceRef} className="dpp-compare-wrap dpp-reveal">
            <table className="dpp-compare">
              <caption className="sr-only">Saga DPP features by plan</caption>
              <colgroup>
                <col />
                <col className="dpp-compare-col" />
                <col className="dpp-compare-col" />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  <th scope="col">
                    Core DPP
                    <small>Plans S to XL</small>
                  </th>
                  <th scope="col">
                    Enterprise
                    <small>Custom development possible</small>
                  </th>
                </tr>
              </thead>
              {FEATURE_GROUPS.map((group) => (
                <tbody key={group.area}>
                  <tr className="dpp-compare-group">
                    <th scope="colgroup" colSpan={3}>
                      {group.area}
                      {group.note && <span className="dpp-compare-tag">{group.note}</span>}
                    </th>
                  </tr>
                  {group.rows.map(([feature, core, enterprise]) => (
                    <tr key={feature}>
                      <th scope="row">{feature}</th>
                      <td>
                        <CellValue value={core} />
                      </td>
                      <td>
                        <CellValue value={enterprise} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </div>
      </section>

      <section
        className="home-section dpp-section"
        id="enterprise"
        aria-labelledby="dpp-enterprise"
      >
        <div className="home-wrap">
          <div ref={entranceRef} className="home-section-head dpp-reveal">
            <div>
              <p className="home-kicker">Enterprise only</p>
              <h2 id="dpp-enterprise">
                Beyond the passport, <span>the full Saga suite.</span>
              </h2>
            </div>
            <p>
              Enterprise customers can also use PSQR’s wider Saga traceability tools, which go past
              DPP compliance into production and stock.
            </p>
          </div>
          <ul className="dpp-suite" role="list">
            {ENTERPRISE_SUITE.map((group) => (
              <li
                key={group.area}
                ref={entranceRef}
                className="home-feature-card home-rounded dpp-reveal"
              >
                <h3>{group.area}</h3>
                <ul className="dpp-checks" role="list">
                  {group.items.map((item) => (
                    <li key={item.name}>
                      <Check size={16} aria-hidden="true" />
                      <div>
                        {item.name}
                        {item.items && (
                          <ul className="dpp-suite-sub" role="list">
                            {item.items.map((sub) => (
                              <li key={sub}>{sub}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-section home-surface-alt dpp-section" aria-labelledby="dpp-plan-cta">
        <div ref={entranceRef} className="home-wrap dpp-plan-cta dpp-reveal">
          <div>
            <h2 id="dpp-plan-cta">
              Not sure which plan <span>fits your range?</span>
            </h2>
            <p className="dpp-lead">
              Tell us how many styles and SKUs you launch each year. Zaynco will help you choose a
              plan and plan the integration with your factory systems.
            </p>
          </div>
          <div className="home-actions">
            <button type="button" className="home-button home-button-accent" onClick={bookDemo}>
              Book a demo <ArrowRight size={17} className="home-action-arrow" aria-hidden="true" />
            </button>
            <a href={'mailto:' + ZAYNCO_EMAIL} className="home-button home-button-outline">
              {ZAYNCO_EMAIL}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
