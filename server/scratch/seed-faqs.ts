import { db } from '../db';
import { services } from '../../src/db/schema';
import { eq } from 'drizzle-orm';

interface FAQ {
  question: string;
  answer: string;
}

const FAQ_DATA: Record<string, FAQ[]> = {
  'web-development': [
    {
      question: 'How long does it typically take to build a web application?',
      answer:
        'Timelines vary by complexity. A marketing website or landing page takes 2-4 weeks, a content-driven site 4-8 weeks, and a full-stack web application with custom dashboards and integrations typically 8-16 weeks. We share a detailed project roadmap during the discovery phase so you always know what to expect.',
    },
    {
      question: 'What technologies do you use for web development?',
      answer:
        'Our core stack includes React (with Next.js or Vite) for the frontend, Node.js / Express or serverless functions for the backend, and PostgreSQL / MySQL for databases. We also work with TypeScript, Tailwind CSS, Drizzle ORM, and deploy to Cloudflare Pages, Vercel, or AWS depending on project requirements.',
    },
    {
      question: 'Will my website be mobile-friendly and accessible?',
      answer:
        'Absolutely. Every project we deliver is fully responsive across all screen sizes and meets WCAG 2.1 AA accessibility standards. We test on real devices and use automated tooling (Lighthouse, axe) to validate performance and accessibility before handoff.',
    },
    {
      question: 'Do you offer post-launch support and maintenance?',
      answer:
        'Yes. All projects include a 30-day post-launch support window at no extra cost. Beyond that, we offer monthly retainer plans for ongoing maintenance, feature additions, security patches, and performance monitoring so your site stays healthy long after launch.',
    },
    {
      question: 'Can you work with our existing codebase or CMS?',
      answer:
        'Definitely. We regularly onboard into existing projects whether that means extending a WordPress or Webflow site, migrating a legacy codebase to a modern stack, or integrating with third-party APIs and headless CMSes like Sanity or Contentful. We start with a codebase audit to surface risks before writing a single line.',
    },
  ],
  'mobile-apps': [
    {
      question: 'Do you build native or cross-platform apps?',
      answer:
        'We build both. For most clients, React Native delivers the best value -- a single codebase that produces high-quality iOS and Android apps with near-native performance. When a project demands deep platform integration (ARKit, HealthKit, Android hardware APIs), we recommend native Swift or Kotlin. We discuss the right fit during discovery.',
    },
    {
      question: 'How do you handle app store submission?',
      answer:
        'We manage the entire submission process for both the Apple App Store and Google Play -- setting up developer accounts if needed, preparing screenshots and metadata, handling review guidelines, and responding to reviewer feedback. Most apps are approved within 1-3 business days on iOS and within hours on Android.',
    },
    {
      question: 'What does the mobile app development process look like?',
      answer:
        'We follow a five-phase process: Discovery and Scoping, UX Wireframing, UI Design, Development and QA, then Launch and Support. You receive interactive prototypes before any code is written, so changes are cheap and the final product matches your vision.',
    },
    {
      question: 'Can you integrate third-party services like payments or maps?',
      answer:
        'Yes -- payment gateways (Stripe, SSLCommerz, bKash), maps (Google Maps, Mapbox), push notifications (Firebase), analytics (Mixpanel, Amplitude), and social logins are all part of our regular toolkit. We also connect to your existing backend or build one from scratch.',
    },
    {
      question: 'How do you ensure app performance and security?',
      answer:
        'Performance is validated with profiling tools on low-end devices, and security is addressed throughout -- encrypted storage, certificate pinning, secure token handling, and OWASP Mobile Top 10 compliance. We also set up crash monitoring (Sentry) and analytics dashboards so you can see real-world performance from day one.',
    },
  ],
  'digital-marketing': [
    {
      question: 'How soon will I see results from digital marketing?',
      answer:
        'Paid advertising (Google Ads, Meta Ads) typically shows measurable results within the first 2-4 weeks. SEO is a longer game -- you can expect meaningful organic traffic growth in 3-6 months, with compounding returns thereafter. We set honest KPI baselines during onboarding so expectations are always aligned.',
    },
    {
      question: 'Which digital marketing channels do you specialise in?',
      answer:
        'We cover the full funnel: Search Engine Optimisation (SEO), Pay-Per-Click advertising (Google/Bing), Social Media Marketing (Meta, LinkedIn, TikTok), Email Automation, Content Marketing, and Conversion Rate Optimisation. Most clients benefit from a multi-channel strategy we recommend the right mix based on your audience and budget.',
    },
    {
      question: 'How do you measure and report on campaign performance?',
      answer:
        'Every client gets a live dashboard (Google Looker Studio or custom) with real-time data on impressions, clicks, conversions, ROAS, and cost-per-acquisition. We send a detailed monthly report with commentary, performance analysis, and the next periods strategy adjustments.',
    },
    {
      question: 'What budget do I need to get started?',
      answer:
        'Our management retainers start from $500/month for small businesses and scale up based on channel complexity and ad spend. Ad spend is separate and billed directly to your accounts for full transparency -- we never mark up media spend. We will recommend a minimum viable budget during the strategy call.',
    },
    {
      question: 'Do you create the content and creatives, or do we supply them?',
      answer:
        'We handle everything -- copywriting, graphic design, video editing, and landing page creation are all in-house. If you have brand assets or existing content you love, we build on them. If you are starting fresh, our creative team develops a full content strategy and style guide first.',
    },
  ],
  'ux-design': [
    {
      question: 'What is your UX design process?',
      answer:
        'We follow a research-first approach: user interviews and competitive analysis, information architecture, low-fidelity wireframes, interactive prototypes, high-fidelity UI design, and then developer handoff with a detailed design system. Each stage is reviewed with you before we move forward.',
    },
    {
      question: 'Do you conduct user research, or do I need to provide it?',
      answer:
        'We can do both. If you already have customer research, surveys, or analytics data, we build on it. If not, we conduct user interviews, contextual enquiries, usability tests, and heuristic evaluations as part of the engagement. Real user insight is the foundation of every design decision we make.',
    },
    {
      question: 'What deliverables will I receive?',
      answer:
        'You will receive interactive Figma prototypes, a scalable design system (colour tokens, typography, component library), annotated specs for developers, and a usability test report. All files are handed over so your team owns them fully after the project ends.',
    },
    {
      question: 'Can you redesign an existing product without breaking it?',
      answer:
        'Absolutely -- this is one of our specialties. We start with a UX audit of your current product, identify friction points, and redesign incrementally where possible. We also manage stakeholder alignment so the transition is smooth for both your team and your users.',
    },
    {
      question: 'How do you make sure the designs are technically feasible?',
      answer:
        'We work closely with developers throughout the process -- either your team or ours. Feasibility reviews happen at the wireframe and prototype stages, long before visual polish is applied, so there are no surprises during development. Our designers understand component-based architecture and responsive constraints.',
    },
  ],
  'iot-solutions': [
    {
      question: 'What kinds of IoT projects do you work on?',
      answer:
        'We design and build end-to-end IoT systems across industrial monitoring, smart buildings, agricultural sensors, asset tracking, energy management, and consumer devices. Our work spans hardware selection, embedded firmware, cloud data pipelines, and the web or mobile dashboards that operators use every day.',
    },
    {
      question: 'Which communication protocols do you support?',
      answer:
        'We work with MQTT, CoAP, HTTP/WebSocket, Modbus, BACnet, LoRaWAN, Zigbee, BLE, and cellular (LTE-M / NB-IoT). Protocol selection depends on range, power budget, data volume, and existing infrastructure -- we recommend the best fit during the system architecture phase.',
    },
    {
      question: 'How do you handle data security for connected devices?',
      answer:
        'Security is designed in from the start: device authentication with X.509 certificates or pre-shared keys, TLS-encrypted communication, firmware signing and OTA update verification, network segmentation, and principle-of-least-privilege access to cloud resources. We also perform threat modelling before deployment.',
    },
    {
      question: 'Can your IoT platform scale to thousands of devices?',
      answer:
        'Yes. Our cloud architecture uses managed IoT brokers (AWS IoT Core, Azure IoT Hub) combined with time-series databases (InfluxDB, TimescaleDB) and horizontal scaling. We have deployed systems managing 10,000+ concurrent device connections with sub-second telemetry ingestion.',
    },
    {
      question: 'Do you provide hardware procurement or only software?',
      answer:
        'We offer full-service engagements that include hardware specification, BOM review, vendor sourcing, PCB design review, and prototype testing -- as well as software-only engagements where you supply the hardware. We adapt to whatever stage your project is at.',
    },
  ],
  branding: [
    {
      question: 'What does a full branding engagement include?',
      answer:
        'A complete branding project covers brand strategy (positioning, values, audience personas), visual identity (logo system, colour palette, typography), brand voice and messaging guidelines, and a brand manual. We also offer rollout support -- applying the identity to business cards, social media kits, presentation templates, and web assets.',
    },
    {
      question: 'How long does a branding project take?',
      answer:
        'A focused brand identity project typically takes 4-6 weeks. A full brand strategy, identity, and rollout engagement is 8-12 weeks. We share a phased timeline and review schedule at kickoff so you always know what is coming next.',
    },
    {
      question: 'Will I own all the design files?',
      answer:
        'Yes -- you receive full ownership of all source files (Figma, Adobe Illustrator, EPS, SVG, PNG) upon final payment. There are no licensing restrictions. You can use, modify, and share your brand assets however you like, forever.',
    },
    {
      question: 'How many concepts and revisions do I get?',
      answer:
        'We present 2-3 distinct visual directions at the concept stage so you can choose the creative path that resonates most. Each selected direction then goes through two rounds of refinements. Additional revision rounds can be added on a time-and-materials basis if needed.',
    },
    {
      question: 'Can you rebrand an existing business without alienating our current audience?',
      answer:
        'Yes -- and we approach rebrands with careful consideration of brand equity. We audit what is working, what is not, and what your audience already loves. Evolutionary rebrands (refined, not replaced) are often the most effective way to modernise without losing recognition.',
    },
  ],
  dpp: [
    {
      question: 'What is a Digital Product Passport (DPP) and why does my business need one?',
      answer:
        'A Digital Product Passport is a structured digital record that captures a products full lifecycle -- materials, manufacturing, carbon footprint, repair history, and end-of-life instructions. The EU Ecodesign for Sustainable Products Regulation (ESPR) mandates DPPs for most product categories by 2026-2030. Beyond compliance, DPPs open new transparency marketing opportunities and streamline supply chain operations.',
    },
    {
      question: 'Which industries and product categories does your DPP solution cover?',
      answer:
        'We have delivered DPP implementations for electronics, textiles, batteries, construction products, and consumer goods. Our platform is built on open standards (GS1 Digital Link, W3C Verifiable Credentials) so it adapts to any regulated category, including those covered under EU Battery Regulation, ESPR, and emerging US supply-chain disclosure laws.',
    },
    {
      question: 'How does your DPP platform integrate with our existing ERP or PLM system?',
      answer:
        'We provide REST API connectors and pre-built adapters for SAP, Oracle, Microsoft Dynamics, and major PLM platforms. Data can be pushed, pulled, or synchronised in real time. For systems without native API support, we offer a flat-file ingestion pipeline with automated validation and mapping.',
    },
    {
      question:
        'How is the product data accessed by consumers, regulators, or supply chain partners?',
      answer:
        'Access is role-based. Public data (sustainability claims, material composition, repair guides) is surfaced via a QR code on the product that opens a consumer-facing web page -- no app download required. Regulators receive machine-readable data exports. Supply chain partners access structured data via authenticated API with granular permission scopes.',
    },
    {
      question: 'Is the DPP data tamper-proof and audit-ready?',
      answer:
        'Yes. Critical data records are anchored to a distributed ledger for immutability and timestamped with verifiable credentials. Every data-change event is logged in a cryptographically verifiable audit trail. This makes the system ready for third-party certification audits and regulatory spot checks without additional manual documentation.',
    },
  ],
  'staff-augmentation': [
    {
      question: 'How quickly can you provide augmented staff?',
      answer:
        'For most roles, we can present 2-3 pre-vetted candidates within 48-72 hours and have your chosen team member actively contributing within one week. For highly specialised roles (e.g. embedded systems engineers, ML researchers), the timeline is 1-2 weeks. We maintain a bench of pre-screened talent to minimise delays.',
    },
    {
      question: 'What skill sets and seniority levels do you cover?',
      answer:
        'We place full-stack developers, frontend (React/Vue/Angular), backend (Node.js, Python, Go, Java), mobile (React Native, iOS, Android), DevOps/cloud engineers, QA automation engineers, UX/product designers, and technical project managers. Seniority ranges from mid-level (3+ years) to principal/staff engineer level.',
    },
    {
      question: 'How are augmented staff vetted?',
      answer:
        'Every candidate completes a multi-stage assessment: CV screening, technical interview with senior engineers, live coding challenge, and reference checks. Only roughly 8% of applicants make it onto our bench. We also do a 2-week probationary review once placed so you can give honest feedback without awkwardness.',
    },
    {
      question: 'Who manages the augmented team members -- you or us?',
      answer:
        'They work under your direct management and follow your sprint cadence, tools, and processes. We stay in the background, handling HR, payroll, benefits, and performance concerns. You get the agility of a contractor with the accountability structure of a managed service.',
    },
    {
      question: 'What are the contract terms -- minimum engagement and notice period?',
      answer:
        'Our standard minimum engagement is 3 months with a 2-week notice period for either party after the first month. Longer-term contracts (6-12 months) come with rate discounts. We also offer short-burst engagements (4-8 weeks) for specific sprints or product launches at a slightly higher daily rate.',
    },
  ],
};

async function main() {
  console.log('Seeding FAQ data for all services...\n');
  for (const [slug, faqs] of Object.entries(FAQ_DATA)) {
    const result = await db
      .update(services)
      .set({ faqs_json: faqs as any })
      .where(eq(services.slug, slug));
    const affectedRows = (result as any)[0]?.affectedRows ?? '?';
    console.log(`  OK  ${slug.padEnd(25)} -> ${faqs.length} FAQs seeded  (rows: ${affectedRows})`);
  }
  console.log('\nAll FAQ data seeded!');
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
