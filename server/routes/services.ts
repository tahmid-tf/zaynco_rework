import { Router, Response } from 'express';
import { db } from '../db';
import { services } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, asc } from 'drizzle-orm';
import * as crypto from 'crypto';

const router = Router();

export const DEFAULT_SERVICES = [
  {
    id: 'svc-web-dev',
    slug: 'web-development',
    title: 'Web Development',
    tagline: 'We build fast, secure web applications and custom CMS systems.',
    short_desc: 'Tailored Laravel web apps, custom headless WordPress setups, Shopify storefronts, and automated API integrations designed to support your operations.',
    accent: '#8B5CF6',
    hero_img: 'https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=1200&auto=format&fit=crop',
    category: 'Development',
    features_json: [
      'Custom Laravel web applications',
      'Headless WordPress & custom CMS',
      'E-commerce platforms (Shopify & WooCommerce)',
      'API integrations & automated workflows',
    ],
    technologies_json: ['Laravel', 'React.js', 'Next.js', 'TypeScript', 'Node.js', 'WordPress', 'Shopify'],
    process_json: [
      { step: '01', title: 'Discovery & Specs', desc: 'Understanding functional needs and architecture.' },
      { step: '02', title: 'Agile Sprints', desc: 'Developing core features with continuous feedback.' },
      { step: '03', title: 'QA & Deployment', desc: 'Rigorous testing and automated CI/CD launch.' }
    ],
    outcomes_json: ['99.9% Uptime guarantee', '<1.2s average page load speed', 'Fully scalable backend infrastructure'],
    related_slugs_json: ['mobile-apps', 'ux-design', 'staff-augmentation'],
    faqs_json: [
      { q: 'What web frameworks do you specialize in?', a: 'We specialize in modern React/Next.js, Node.js, and enterprise Laravel applications.' }
    ],
    order_index: 1,
    is_active: true,
    seo_title: 'Web Development Services | Zaynco Solution',
    seo_desc: 'Engineering scalable web platforms, custom CMS, and high-performance e-commerce solutions.',
  },
  {
    id: 'svc-mobile-apps',
    slug: 'mobile-apps',
    title: 'Mobile App Development',
    tagline: 'Native performance on iOS & Android using Flutter & React Native.',
    short_desc: 'Building intuitive, high-converting mobile applications tailored to your enterprise requirements.',
    accent: '#3B82F6',
    hero_img: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=1200&auto=format&fit=crop',
    category: 'Development',
    features_json: [
      'Cross-platform Flutter & React Native development',
      'Native iOS (Swift) & Android (Kotlin)',
      'Offline-first synchronization & push notifications',
      'App Store & Google Play publishing support',
    ],
    technologies_json: ['Flutter', 'React Native', 'Swift', 'Kotlin', 'Firebase'],
    process_json: [
      { step: '01', title: 'UX Prototyping', desc: 'Wireframing intuitive mobile journeys.' },
      { step: '02', title: 'Core Development', desc: 'Building responsive cross-platform apps.' },
      { step: '03', title: 'Store Release', desc: 'Handling app store compliance and deployment.' }
    ],
    outcomes_json: ['4.8+ App Store rating average', '60% faster cross-platform dev cycles'],
    related_slugs_json: ['web-development', 'ux-design'],
    faqs_json: [
      { q: 'Do you build native or cross-platform apps?', a: 'We support both React Native/Flutter for cross-platform efficiency and native Swift/Kotlin for performance-critical tasks.' }
    ],
    order_index: 2,
    is_active: true,
    seo_title: 'Mobile App Development Services | Zaynco Solution',
    seo_desc: 'High-performance mobile applications built for iOS and Android platforms.',
  },
  {
    id: 'svc-digital-marketing',
    slug: 'digital-marketing',
    title: 'Digital Marketing & Growth',
    tagline: 'Data-driven SEO, Google Ads, and social media ROI campaigns.',
    short_desc: 'Maximizing qualified lead generation, B2B pipeline growth, and conversion rate optimization.',
    accent: '#10B981',
    hero_img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop',
    category: 'Marketing',
    features_json: [
      'Technical B2B & E-commerce SEO audits',
      'Google Ads (PPC) & Meta Ad campaigns',
      'Content strategy & conversion copy',
      'Comprehensive analytics & attribution tracking',
    ],
    technologies_json: ['Google Analytics 4', 'Google Tag Manager', 'SEMrush', 'Meta Business Suite'],
    process_json: [
      { step: '01', title: 'SEO Audit', desc: 'Identifying technical gaps and growth keyword opportunities.' },
      { step: '02', title: 'Campaign Launch', desc: 'Targeting high-intent buyers with high-converting ads.' },
      { step: '03', title: 'Scale & Optimize', desc: 'Refining CAC and ROAS weekly.' }
    ],
    outcomes_json: ['3.4x average ROI increase', '45% reduction in Customer Acquisition Cost'],
    related_slugs_json: ['web-development', 'branding'],
    faqs_json: [
      { q: 'How fast can we expect SEO results?', a: 'Technical improvements reflect within 3-4 weeks, while organic keyword ranking grows sustainably over 3-6 months.' }
    ],
    order_index: 3,
    is_active: true,
    seo_title: 'Digital Marketing & SEO Services | Zaynco Solution',
    seo_desc: 'Accelerate enterprise growth with data-driven SEO, Google Ads, and conversion rate optimization.',
  },
  {
    id: 'svc-ux-design',
    slug: 'ux-design',
    title: 'UI/UX Design & Branding',
    tagline: 'User-centered product design that enhances conversion and engagement.',
    short_desc: 'Transforming complex software requirements into intuitive, aesthetically striking user experiences.',
    accent: '#F43F5E',
    hero_img: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?q=80&w=1200&auto=format&fit=crop',
    category: 'Design',
    features_json: [
      'Interactive Figma prototypes & design systems',
      'User journey mapping & usability testing',
      'Responsive web & mobile UI design',
      'Complete brand identity design packages',
    ],
    technologies_json: ['Figma', 'Adobe CC', 'Principle', 'Rive', 'Storybook'],
    process_json: [
      { step: '01', title: 'User Research', desc: 'Analyzing target audience behaviors.' },
      { step: '02', title: 'UI System', desc: 'Creating scalable component libraries.' },
      { step: '03', title: 'Handoff', desc: 'Providing pixel-perfect dev specs.' }
    ],
    outcomes_json: ['+52% higher user retention', 'Clean, documented design systems'],
    related_slugs_json: ['web-development', 'mobile-apps', 'branding'],
    faqs_json: [
      { q: 'Do you create custom design systems?', a: 'Yes, we build modular Figma design systems and component libraries tailored to your brand.' }
    ],
    order_index: 4,
    is_active: true,
    seo_title: 'UI/UX Product Design Services | Zaynco Solution',
    seo_desc: 'Designing intuitive web and mobile interfaces that elevate user satisfaction and drive conversions.',
  },
  {
    id: 'svc-iot-solutions',
    slug: 'iot-solutions',
    title: 'IoT & Embedded Systems',
    tagline: 'Industrial IoT engineering, sensor telemetry, and hardware integration.',
    short_desc: 'Connecting physical machinery and smart sensors to centralized web dashboards for real-time monitoring.',
    accent: '#F97316',
    hero_img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop',
    category: 'Technology',
    features_json: [
      'MQTT & HTTP telemetry ingestion pipelines',
      'Embedded firmware & Modbus integration',
      'Real-time web monitoring dashboards',
      'Predictive maintenance & automated alert triggers',
    ],
    technologies_json: ['MQTT', 'Node-RED', 'Python', 'C/C++', 'AWS IoT Core', 'Grafana'],
    process_json: [
      { step: '01', title: 'Hardware Audit', desc: 'Assessing sensor specs and protocols.' },
      { step: '02', title: 'Pipeline Setup', desc: 'Engineering robust telemetry data ingestion.' },
      { step: '03', title: 'Dashboard', desc: 'Deploying real-time monitoring interfaces.' }
    ],
    outcomes_json: ['99.95% telemetry stream uptime', 'Instant latency alerts under 500ms'],
    related_slugs_json: ['web-development', 'dpp'],
    faqs_json: [
      { q: 'What protocols do you support for hardware connectivity?', a: 'We support MQTT, HTTP REST, CoAP, Modbus RTU/TCP, and WebSockets.' }
    ],
    order_index: 5,
    is_active: true,
    seo_title: 'Industrial IoT & Embedded Systems | Zaynco Solution',
    seo_desc: 'Enterprise IoT hardware integration, MQTT telemetry pipelines, and real-time dashboard engineering.',
  },
  {
    id: 'svc-branding',
    slug: 'branding',
    title: 'Brand Strategy & Identity',
    tagline: 'Crafting distinct corporate brand identities that resonate globally.',
    short_desc: 'Positioning your business for long-term growth with memorable logos, style guides, and collateral.',
    accent: '#EC4899',
    hero_img: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?q=80&w=1200&auto=format&fit=crop',
    category: 'Design',
    features_json: [
      'Corporate logo design & brand guidelines',
      'Typography & color palette definition',
      'Marketing collateral & pitch deck design',
      'Brand positioning & messaging guidelines',
    ],
    technologies_json: ['Figma', 'Illustrator', 'Photoshop', 'InDesign'],
    process_json: [
      { step: '01', title: 'Brand Discovery', desc: 'Uncovering core values and market positioning.' },
      { step: '02', title: 'Identity Concepts', desc: 'Developing distinct visual directions.' },
      { step: '03', title: 'Style Guide', desc: 'Delivering full asset packages and usage rules.' }
    ],
    outcomes_json: ['Unified brand presence across all channels', 'High-impact pitch decks'],
    related_slugs_json: ['ux-design', 'digital-marketing'],
    faqs_json: [
      { q: 'What is included in a complete brand package?', a: 'Full logo suite, vector source files, brand guidelines PDF, typography rules, color swatches, and business card/collateral templates.' }
    ],
    order_index: 6,
    is_active: true,
    seo_title: 'Brand Strategy & Corporate Identity Services | Zaynco Solution',
    seo_desc: 'Build a powerful global brand identity with custom logos, style guides, and marketing assets.',
  },
  {
    id: 'svc-dpp',
    slug: 'dpp',
    title: 'Digital Product Passport (DPP)',
    tagline: 'EU regulatory compliance, QR trace systems, and ESG passport tracking.',
    short_desc: 'End-to-end Digital Product Passport systems compliant with EU Ecodesign regulation (ESPR).',
    accent: '#06B6D4',
    hero_img: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1200&auto=format&fit=crop',
    category: 'Technology',
    features_json: [
      'EU ESPR regulatory compliance architecture',
      'Secure QR code generation & supply chain tracing',
      'ESG data verification & circular economy metrics',
      'API integration with existing ERP / PLM platforms',
    ],
    technologies_json: ['GS1 Digital Link', 'PostgreSQL', 'Node.js', 'QR Code SDK', 'Docker'],
    process_json: [
      { step: '01', title: 'Compliance Audit', desc: 'Mapping product data against EU ESPR mandates.' },
      { step: '02', title: 'DPP Engine', desc: 'Building GS1 digital link endpoints and database.' },
      { step: '03', title: 'Supply Chain Sync', desc: 'Connecting supplier APIs for automated tracking.' }
    ],
    outcomes_json: ['100% compliance with EU ESPR guidelines', 'Tamper-evident supply chain tracking'],
    related_slugs_json: ['iot-solutions', 'web-development'],
    faqs_json: [
      { q: 'Why is a Digital Product Passport required for EU exports?', a: 'The EU Ecodesign for Sustainable Products Regulation (ESPR) mandates accessible product lifecycle and circularity data for compliance.' }
    ],
    order_index: 7,
    is_active: true,
    seo_title: 'Digital Product Passport (DPP) Solutions | Zaynco Solution',
    seo_desc: 'EU ESPR compliant Digital Product Passports, supply chain traceability, and ESG passport systems.',
  },
  {
    id: 'svc-offshore-staff-augmentation',
    slug: 'offshore-staff-augmentation',
    title: 'Offshore Staff Augmentation',
    tagline: 'Scale your engineering team with elite offshore software developers.',
    short_desc:
      'Embed senior React, Node.js, Python, Laravel, and Mobile engineers into your team to accelerate delivery while saving up to 60% on hiring overhead.',
    accent: '#6366F1',
    hero_img: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1200&auto=format&fit=crop',
    category: 'Development',
    features_json: [
      'Pre-vetted senior & lead offshore developers (top 3% talent pool)',
      'Flexible engagement models (Full-Time Dedicated or Monthly Retainers)',
      'Direct integration into Slack, Jira, GitHub & daily standups',
      'Zero recruitment fees & 100% IP rights assignment',
      'Full Zaynco HR, payroll, compliance & benefits management',
      'Risk-free trial period with developer replacement guarantee',
    ],
    technologies_json: ['React & Next.js', 'Node.js & TypeScript', 'Python & Go', 'Laravel & PHP', 'Flutter & Mobile', 'Docker & Kubernetes', 'AWS & Cloud Infrastructure'],
    process_json: [
      { step: '01', title: 'Requirements Alignment', desc: 'Analyzing tech stack, seniority, and project timelines to define targets.' },
      { step: '02', title: 'Talent Shortlist', desc: 'Presenting a curated shortlist of pre-screened senior developers within 48 hours.' },
      { step: '03', title: 'Direct Interview', desc: 'Live coding interviews and culture fit assessments directly with your team.' },
      { step: '04', title: 'Seamless Integration', desc: 'Onboarding developers into your Slack, Jira, and repositories under your management.' },
    ],
    outcomes_json: ['Senior developers onboarded in under 48 hours', 'Save 50%-60% compared to local recruitment overhead', '95%+ 12-month developer retention rate'],
    related_slugs_json: ['web-development', 'mobile-apps'],
    faqs_json: [
      { q: 'What is Offshore Staff Augmentation?', a: 'Offshore Staff Augmentation is a flexible hiring strategy where dedicated remote software engineers join your internal team to extend development capacity without long-term recruitment overhead.' },
      { q: 'How quickly can offshore engineers join our project?', a: 'Pre-vetted senior developers can be interviewed and onboarded directly into your team workflows within 48 hours.' },
      { q: 'Who manages the offshore developers daily?', a: 'You maintain 100% direct management over daily tasks, standups, and code reviews while Zaynco handles HR, payroll, administrative support, and workstation setup.' },
      { q: 'How is code security and IP protected?', a: 'We execute comprehensive NDAs and strict IP assignment agreements, ensuring 100% of code, data, and intellectual property remains exclusively yours.' }
    ],
    order_index: 8,
    is_active: true,
    seo_title: 'Offshore Staff Augmentation & Dedicated Engineering Teams | Zaynco Solution',
    seo_desc: 'Scale your team with top-tier offshore React, Node.js, Python, Laravel, and mobile developers on demand. Save up to 60% on hiring overhead with zero latency.',
  },
];

export async function ensureOffshoreStaffAugmentationUpdated() {
  try {
    const target = DEFAULT_SERVICES.find((s) => s.slug === 'offshore-staff-augmentation');
    if (!target) return;

    // Check for legacy slug 'staff-augmentation' or old title in database
    const existing = await db
      .select({ id: services.id, slug: services.slug })
      .from(services)
      .where(or(eq(services.slug, 'staff-augmentation'), eq(services.slug, 'offshore-staff-augmentation'), eq(services.id, 'svc-staff-augmentation')))
      .limit(1);

    if (existing.length > 0) {
      const rowId = existing[0].id;
      await db
        .update(services)
        .set({
          slug: target.slug,
          title: target.title,
          tagline: target.tagline,
          short_desc: target.short_desc,
          seo_title: target.seo_title,
          seo_desc: target.seo_desc,
          features_json: JSON.stringify(target.features_json),
          technologies_json: JSON.stringify(target.technologies_json),
          process_json: JSON.stringify(target.process_json),
          outcomes_json: JSON.stringify(target.outcomes_json),
          faqs_json: JSON.stringify(target.faqs_json),
        })
        .where(eq(services.id, rowId));
      console.log('✓ Successfully updated database service record to Offshore Staff Augmentation.');
    }
  } catch (err) {
    console.error('Error updating Offshore Staff Augmentation in DB:', err);
  }
}

export async function ensureServicesSeeded() {
  try {
    const existing = await db.select().from(services).limit(1);
    if (existing.length === 0) {
      for (const item of DEFAULT_SERVICES) {
        await db.insert(services).values(item);
      }
      console.log(`✓ Seeded ${DEFAULT_SERVICES.length} default services into database.`);
    }
  } catch (err) {
    console.error('Failed to seed services:', err);
  }
}

const normalize = (v: any) => (Array.isArray(v) ? v : typeof v === 'string' ? safeParse(v) : []);
const safeParse = (s: string) => {
  try {
    const j = JSON.parse(s);
    return Array.isArray(j) ? j : [];
  } catch {
    return [];
  }
};
const row = (s: any) => ({
  ...s,
  features_json: normalize(s.features_json),
  technologies_json: normalize(s.technologies_json),
  process_json: normalize(s.process_json),
  outcomes_json: normalize(s.outcomes_json),
  related_slugs_json: normalize(s.related_slugs_json),
  faqs_json: normalize(s.faqs_json),
});

// GET /api/bossman/services
router.get('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await ensureServicesSeeded();
    const results = await db.select().from(services).orderBy(asc(services.order_index));
    res.json(results.map(row));
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/bossman/services/:id
router.get(
  '/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      const results = await db.select().from(services).where(eq(services.id, id)).limit(1);
      if (!results[0]) {
        res.status(404).json({ error: 'Service not found' });
        return;
      }
      res.json(row(results[0]));
    } catch (error) {
      console.error('Error fetching service:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// POST /api/bossman/services
router.post('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const {
    slug,
    title,
    tagline,
    short_desc,
    accent,
    hero_img,
    category,
    features_json,
    technologies_json,
    process_json,
    outcomes_json,
    related_slugs_json,
    faqs_json,
    order_index,
    is_active,
    seo_title,
    seo_desc,
    canonical_url,
    og_title,
    og_desc,
    og_image,
    og_image_alt,
    robots,
    focus_keyword,
    schema_json,
  } = req.body;
  const id = crypto.randomUUID();
  try {
    await db.insert(services).values({
      id,
      slug,
      title,
      tagline,
      short_desc: short_desc || '',
      accent: accent || '#2776ea',
      hero_img: hero_img || '',
      category: category || 'Development',
      features_json: features_json || [],
      technologies_json: technologies_json || [],
      process_json: process_json || [],
      outcomes_json: outcomes_json || [],
      related_slugs_json: related_slugs_json || [],
      faqs_json: faqs_json || [],
      order_index: order_index || 0,
      is_active: is_active !== false,
      seo_title: seo_title || null,
      seo_desc: seo_desc || null,
      canonical_url: canonical_url || null,
      og_title: og_title || null,
      og_desc: og_desc || null,
      og_image: og_image || null,
      og_image_alt: og_image_alt || null,
      robots: robots || 'index, follow',
      focus_keyword: focus_keyword || null,
      schema_json: schema_json || null,
    });
    res.json({ id, success: true });
  } catch (error) {
    console.error('Error creating service:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/bossman/services/:id
router.put('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const {
    slug,
    title,
    tagline,
    short_desc,
    accent,
    hero_img,
    category,
    features_json,
    technologies_json,
    process_json,
    outcomes_json,
    related_slugs_json,
    faqs_json,
    order_index,
    is_active,
    seo_title,
    seo_desc,
    canonical_url,
    og_title,
    og_desc,
    og_image,
    og_image_alt,
    robots,
    focus_keyword,
    schema_json,
  } = req.body;
  try {
    await db
      .update(services)
      .set({
        slug,
        title,
        tagline,
        short_desc: short_desc || '',
        accent: accent || '#2776ea',
        hero_img: hero_img || '',
        category: category || 'Development',
        features_json: features_json || [],
        technologies_json: technologies_json || [],
        process_json: process_json || [],
        outcomes_json: outcomes_json || [],
        related_slugs_json: related_slugs_json || [],
        faqs_json: faqs_json || [],
        order_index: typeof order_index === 'number' ? order_index : 0,
        is_active: is_active !== false,
        seo_title: seo_title || null,
        seo_desc: seo_desc || null,
        canonical_url: canonical_url || null,
        og_title: og_title || null,
        og_desc: og_desc || null,
        og_image: og_image || null,
        og_image_alt: og_image_alt || null,
        robots: robots || 'index, follow',
        focus_keyword: focus_keyword || null,
        schema_json: schema_json || null,
      })
      .where(eq(services.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating service:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/bossman/services/:id
router.delete('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await db.delete(services).where(eq(services.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting service:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
