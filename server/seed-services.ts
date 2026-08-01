/**
 * seed-services.ts  –  Seeds all 8 services matching _shared.tsx exactly
 * Run: npx tsx server/seed-services.ts
 */
import { db } from './db';
import { services } from '../src/db/schema';
import { eq } from 'drizzle-orm';
import * as crypto from 'crypto';

const ALL_SERVICES = [
  {
    slug: 'web-development',
    title: 'Web Development',
    tagline: 'Web platforms engineered to load fast, rank well, and hold up under growth.',
    short_desc:
      'Tailored Laravel web apps, custom headless WordPress setups, Shopify storefronts, and automated API integrations designed to support your operations.',
    accent: '#8B5CF6',
    hero_img: '/img/services/web-dev.webp',
    category: 'Development',
    features_json: [
      'Custom Laravel web applications',
      'Headless WordPress & custom CMS',
      'Shopify & BigCommerce storefronts',
      'API integrations & custom endpoints',
      'Web accessibility & performance tuning',
      'Long-term SLA maintenance contracts',
    ],
    technologies_json: ['React', 'Laravel', 'WordPress', 'Shopify', 'Next.js'],
    process_json: [
      {
        title: 'Discovery',
        desc: 'We sit down to document your workflows, API requirements, and functional specifications.',
      },
      {
        title: 'Design',
        desc: 'We design wireframes and high-fidelity layout options based on your brand style guide.',
      },
      {
        title: 'Development',
        desc: 'We build in weekly sprints, pushing code to a staging environment so you can review progress.',
      },
      {
        title: 'Launch',
        desc: 'We run final QA checklists, security tests, and deploy to your production server.',
      },
    ],
    outcomes_json: [
      'Stable, documented codebase',
      'Optimized Core Web Vitals',
      '99.9% uptime SLA options',
    ],
    related_slugs_json: ['ux-design', 'digital-marketing', 'branding'],
    order_index: 0,
    is_active: true,
  },
  {
    slug: 'mobile-apps',
    title: 'Mobile Apps',
    tagline: 'Apps your users actually keep — built native or cross-platform, launched clean.',
    short_desc:
      'Product development using React Native and Flutter for fast cross-platform deployment, or native Swift and Kotlin for heavy device integrations.',
    accent: '#00E8FF',
    hero_img: '/img/services/mobile-dev.webp',
    category: 'Development',
    features_json: [
      'React Native & Flutter development',
      'Native iOS (Swift & SwiftUI) apps',
      'Native Android (Kotlin & Java) apps',
      'App Store & Play Store deployment',
      'Push notifications & local sync',
      'Offline database support',
    ],
    technologies_json: [
      'React Native',
      'Flutter',
      'Swift',
      'Kotlin',
      'Firebase',
      'REST APIs',
      'GraphQL',
      'Expo',
    ],
    process_json: [
      {
        title: 'Research',
        desc: 'We map out user flows, device permission requirements, and offline capabilities.',
      },
      {
        title: 'Prototype',
        desc: 'We build interactive Figma prototypes to walk through the app experience before coding.',
      },
      {
        title: 'Engineering',
        desc: 'Clean mobile architectures using modern state management and automated test builds.',
      },
      {
        title: 'Store Launch',
        desc: 'We handle the complete Apple and Google store submission, review, and release process.',
      },
    ],
    outcomes_json: [
      'Clean, approved store listings',
      'Crash rates below 0.1%',
      'Flexible offline data handling',
    ],
    related_slugs_json: ['ux-design', 'web-development', 'digital-marketing'],
    order_index: 1,
    is_active: true,
  },
  {
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    tagline: 'Performance marketing and technical SEO that drives real pipeline.',
    short_desc:
      'Google Ads campaign management, custom technical SEO auditing, email flow setups, and clear ROI tracking built directly on Google Analytics 4.',
    accent: '#10B981',
    hero_img: '/img/services/cloud-infra.webp',
    category: 'Marketing',
    features_json: [
      'Technical SEO audits & core fixes',
      'Google & Meta ad campaign setup',
      'Organic content writing strategies',
      'Klaviyo & Mailchimp email flows',
      'Conversion tracking & audit setup',
      'Monthly reports showing lead sources',
    ],
    technologies_json: [
      'Google Ads',
      'Meta Ads',
      'Semrush',
      'Ahrefs',
      'HubSpot',
      'Mailchimp',
      'GA4',
      'Looker Studio',
    ],
    process_json: [
      {
        title: 'Audit',
        desc: 'We review your current traffic, tracking setups, ad performance, and SEO errors.',
      },
      {
        title: 'Strategy',
        desc: 'We select the highest-intent channels matching your customer acquisition cost goals.',
      },
      {
        title: 'Execute',
        desc: 'We draft copy, build target keyword clusters, and launch and optimize campaign structures.',
      },
      {
        title: 'Report',
        desc: 'You receive clean, monthly dashboard reviews linking budget directly to acquired leads.',
      },
    ],
    outcomes_json: [
      'Clear lead-attribution dashboards',
      'Fixed search console index issues',
      'Measurable increase in organic rank',
    ],
    related_slugs_json: ['branding', 'ux-design', 'web-development'],
    order_index: 2,
    is_active: true,
  },
  {
    slug: 'ux-design',
    title: 'UX Design',
    tagline: 'Design that gets validated by real users before a single line of code is written.',
    short_desc:
      'User journeys, wireframes, high-fidelity UI layout designs in Figma, interactive design systems, and usability testing to validate concepts before development.',
    accent: '#F43F5E',
    hero_img: '/img/services/data-ai.webp',
    category: 'Design',
    features_json: [
      'User research & persona workshops',
      'Interactive Figma wireframing',
      'High-fidelity UI screen layouts',
      'Custom interactive design systems',
      'Maze usability testing & feedback',
      'Developer handoff documentation',
    ],
    technologies_json: [
      'Figma',
      'FigJam',
      'Maze',
      'Hotjar',
      'Lottie',
      'Storybook',
      'Principle',
      'ProtoPie',
    ],
    process_json: [
      {
        title: 'Research',
        desc: 'We run interviews and competitive research to map screen priorities and user goals.',
      },
      {
        title: 'Concept',
        desc: 'We draw quick user flows and wireframes to finalize application architecture.',
      },
      {
        title: 'Design',
        desc: 'We design detailed mockups and components, building a reusable library in Figma.',
      },
      {
        title: 'Validate',
        desc: 'We run interactive prototype tests with users to spot friction points early.',
      },
    ],
    outcomes_json: [
      'Figma design system aligned to code',
      'Usability-tested user flow models',
      'Faster developer handoff',
    ],
    related_slugs_json: ['web-development', 'mobile-apps', 'branding'],
    order_index: 3,
    is_active: true,
  },
  {
    slug: 'iot-solutions',
    title: 'IoT Solutions',
    tagline: 'Turn your physical operations into real-time data you can act on.',
    short_desc:
      'Connecting ESP32 and Raspberry Pi hardware to custom web dashboards using MQTT protocols for agriculture, aquaculture, and facility monitoring.',
    accent: '#F97316',
    hero_img: '/img/services/ui-ux.webp',
    category: 'Technology',
    features_json: [
      'ESP32 & Raspberry Pi firmware development',
      'Real-time web monitoring dashboards',
      'Industrial sensor calibration & setups',
      'MQTT telemetry data pipelines',
      'Building Management System (BMS) setups',
      'Offline-first hardware queuing',
    ],
    technologies_json: [
      'Arduino',
      'Raspberry Pi',
      'ESP32',
      'MQTT',
      'Node-RED',
      'InfluxDB',
      'Grafana',
      'AWS IoT',
    ],
    process_json: [
      {
        title: 'Site Survey',
        desc: 'We audit your physical environment to plan connectivity, power, and sensor mounts.',
      },
      {
        title: 'Prototype',
        desc: 'We build a breadboard prototype with real components to test data reads on-site.',
      },
      {
        title: 'Deploy',
        desc: 'We install calibrated hardware cabinets with industrial wiring and power back-ups.',
      },
      {
        title: 'Monitor',
        desc: 'We set up automated alerts, data retention limits, and secure firmware updates.',
      },
    ],
    outcomes_json: [
      'Prevent operational downtime',
      'Telemetry dashboards for field assets',
      'Vetted hardware-firmware engineering',
    ],
    related_slugs_json: ['web-development', 'ux-design', 'mobile-apps'],
    order_index: 4,
    is_active: true,
  },
  {
    slug: 'branding',
    title: 'Branding',
    tagline: 'A brand identity that makes you look as serious as the work you actually do.',
    short_desc:
      'Custom logo design, comprehensive brand style books, packaging concepts, and collateral assets that align your visual presence across web and print.',
    accent: '#A855F7',
    hero_img: '/img/products/product-1.webp',
    category: 'Design',
    features_json: [
      'Custom logo mark design',
      'Typography & color systems',
      'Brand voice guidelines & copywriting',
      'Corporate presentation templates',
      'Custom business cards & stationery',
      'Packaging & retail label concepts',
    ],
    technologies_json: [
      'Adobe Illustrator',
      'Photoshop',
      'InDesign',
      'Figma',
      'After Effects',
      'Premiere Pro',
    ],
    process_json: [
      {
        title: 'Discovery',
        desc: 'We gather visual references, brand goals, and target demographics to set the mood.',
      },
      {
        title: 'Concept',
        desc: 'We present three different visual directions showing how the logos live on real assets.',
      },
      {
        title: 'Refine',
        desc: "We edit and finalize the selected visual assets based on your team's feedback.",
      },
      {
        title: 'Deliver',
        desc: 'We package all print and digital file formats with an explanatory style book.',
      },
    ],
    outcomes_json: [
      'Distinct visual market positioning',
      'Cohesive design assets for scale',
      'Comprehensive brand style books',
    ],
    related_slugs_json: ['ux-design', 'digital-marketing', 'web-development'],
    order_index: 5,
    is_active: true,
  },
  {
    slug: 'dpp',
    title: 'Digital Product Passport (DPP)',
    tagline: 'Get compliant before the deadline — not after the fine.',
    short_desc:
      'Developing secure product lifecycle registries, GS1 Digital Link URL redirect engines, and multi-language passport portals for textiles, batteries, and electronics.',
    accent: '#0D9488',
    hero_img: '/img/products/product-2.webp',
    category: 'Technology',
    features_json: [
      'ESPR compliance auditing checks',
      'GS1 Digital Link URL resolvers',
      'Multi-language digital passports',
      'REST APIs for ERP & PIM systems',
      'Secure supply chain databases',
      'QR code, RFID, and NFC integrations',
    ],
    technologies_json: [
      'GS1 standards',
      'QR / NFC / RFID',
      'Node.js',
      'React',
      'PostgreSQL',
      'MQTT',
      'AWS',
      'API Gateways',
    ],
    process_json: [
      {
        title: 'Audit',
        desc: 'We check your product categories against the latest EU ESPR delegated act timelines.',
      },
      {
        title: 'Structure',
        desc: 'We set up compliance fields, recycling details, and materials composition records.',
      },
      {
        title: 'Integrate',
        desc: 'We set up secure APIs connecting your active inventory database to the DPP registry.',
      },
      {
        title: 'Deploy',
        desc: 'We generate GS1 Digital Link URLs ready for printing on tags, boxes, or labels.',
      },
    ],
    outcomes_json: [
      'ESPR-ready digital registry pages',
      'GS1 Digital Link redirect servers',
      'Secure supply chain API endpoints',
    ],
    related_slugs_json: ['web-development', 'iot-solutions', 'ux-design'],
    order_index: 6,
    is_active: true,
  },
  {
    slug: 'offshore-staff-augmentation',
    title: 'Offshore Staff Augmentation',
    tagline: 'Scale your engineering team with elite offshore software developers.',
    short_desc:
      'Embed senior React, Node.js, Python, Laravel, and Mobile engineers into your team to accelerate delivery while saving up to 60% on hiring overhead.',
    accent: '#EC4899',
    hero_img: '/img/products/product-3.webp',
    category: 'Development',
    features_json: [
      'Pre-vetted senior & lead offshore developers (top 3% talent pool)',
      'Flexible engagement models (Full-Time Dedicated or Retainer)',
      'Direct integration into Slack, Jira, GitHub & daily standups',
      'Zero recruitment fees & 100% IP rights ownership',
      'Full Zaynco HR, payroll, compliance & benefits management',
      'Risk-free trial period with developer replacement guarantee',
    ],
    technologies_json: [
      'React & Next.js',
      'Node.js & TypeScript',
      'Python & Go',
      'Laravel & PHP',
      'iOS & Android (Flutter)',
      'AWS & Docker',
      'Automated QA & CI/CD',
    ],
    process_json: [
      {
        title: 'Requirements Alignment',
        desc: 'We analyze your tech stack, seniority requirements, and project roadmap to define target candidate profiles.',
      },
      {
        title: 'Talent Shortlist',
        desc: 'We present a curated shortlist of pre-screened senior offshore engineers within 48 hours.',
      },
      {
        title: 'Direct Interview',
        desc: 'You conduct live technical interviews and coding assessments to verify skills and culture fit.',
      },
      {
        title: 'Seamless Onboarding',
        desc: 'Engineers are embedded directly into your Slack, Jira, and GitHub repositories under your management.',
      },
    ],
    outcomes_json: [
      'Senior engineers onboarded in under 48 hours',
      'Save 50%-60% compared to local hiring costs',
      '95%+ 12-month developer retention rate',
    ],
    related_slugs_json: ['web-development', 'mobile-apps', 'ux-design'],
    order_index: 7,
    is_active: true,
  },
];

async function seedServices() {
  console.log('🌱 Seeding all 8 services...\n');

  for (const s of ALL_SERVICES) {
    try {
      const existing = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.slug, s.slug))
        .limit(1);

      if (existing.length > 0) {
        await db
          .update(services)
          .set({
            title: s.title,
            tagline: s.tagline,
            short_desc: s.short_desc,
            accent: s.accent,
            hero_img: s.hero_img,
            category: s.category,
            features_json: s.features_json,
            technologies_json: s.technologies_json,
            process_json: s.process_json,
            outcomes_json: s.outcomes_json,
            related_slugs_json: s.related_slugs_json,
            order_index: s.order_index,
            is_active: s.is_active,
          })
          .where(eq(services.slug, s.slug));
        console.log(`  ✓ Updated:  ${s.slug}`);
      } else {
        await db.insert(services).values({
          id: crypto.randomUUID(),
          ...s,
        });
        console.log(`  ✓ Created:  ${s.slug}`);
      }
    } catch (err) {
      console.error(`  ✗ Error on ${s.slug}:`, err);
    }
  }

  console.log(`\n✅ Done! ${ALL_SERVICES.length} services seeded.\n`);
  process.exit(0);
}

seedServices();
