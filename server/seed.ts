import { db } from './db';
import { navigationLinks, products, globalSettings } from '../src/db/schema';
import { seedAllPages } from './seed-pages';
import * as crypto from 'crypto';

async function seed() {
  console.log('🌱 Seeding database...');

  try {
    // 1. Seed Global Settings
    console.log('Seeding settings...');
    const settings = [
      { key: 'siteName', value: 'Zaynco Solutions' },
      {
        key: 'siteDescription',
        value: 'Modern digital agency building scalable and beautiful web applications.',
      },
      { key: 'contactEmail', value: 'hello@zaynco.com' },
      { key: 'customHeadScripts', value: '<!-- Head Scripts -->' },
      { key: 'customBodyScripts', value: '<!-- Body Scripts -->' },
    ];
    for (const setting of settings) {
      await db
        .insert(globalSettings)
        .values(setting)
        .onDuplicateKeyUpdate({ set: { value: setting.value } });
    }

    // 2. Seed Navigation Links (only if table is empty — avoids duplicates on re-runs)
    console.log('Seeding navigation...');
    const existingNav = await db.select({ id: navigationLinks.id }).from(navigationLinks);
    if (existingNav.length === 0) {
      const navLinks = [
        {
          id: crypto.randomUUID(),
          label: 'Home',
          url: '/',
          order_index: 0,
          is_active: true,
          location: 'header',
        },
        {
          id: crypto.randomUUID(),
          label: 'Services',
          url: '/services',
          order_index: 1,
          is_active: true,
          location: 'header',
        },
        {
          id: crypto.randomUUID(),
          label: 'Products',
          url: '/products',
          order_index: 2,
          is_active: true,
          location: 'header',
        },
        {
          id: crypto.randomUUID(),
          label: 'About',
          url: '/about',
          order_index: 3,
          is_active: true,
          location: 'header',
        },
        {
          id: crypto.randomUUID(),
          label: 'Contact',
          url: '/contact',
          order_index: 4,
          is_active: true,
          location: 'header',
        },
      ];
      for (const link of navLinks) {
        await db.insert(navigationLinks).values(link);
      }
    } else {
      console.log(`  • navigation already has ${existingNav.length} link(s), skipping`);
    }

    // 3. Seed Products (Packages)
    console.log('Seeding products/packages...');
    await db.delete(products);

    const realProducts = [
      {
        id: 'launchkit',
        title: 'LaunchKit',
        description:
          'Everything a new business needs to establish a compelling, custom online presence — delivered fast, built to last.',
        price: 1290,
        features_json: JSON.stringify([
          '5-page responsive website',
          'Custom logo & brand kit',
          '1 year managed hosting',
          '3-month SEO foundation',
          'Google Analytics & Search Console setup',
          '60-day post-launch support',
        ]),
        is_active: true,
      },
      {
        id: 'growthsuite',
        title: 'GrowthSuite',
        description:
          'A complete monthly digital marketing and SEO engine — content, ads, social campaigns, and transparent reports handled end-to-end.',
        price: 490,
        features_json: JSON.stringify([
          'SEO content strategy & execution',
          'Google Ads campaign management',
          'Social media management (3 platforms)',
          '4 email campaigns per month',
          'Monthly analytics & ROI report',
          'Dedicated account manager',
        ]),
        is_active: true,
      },
      {
        id: 'appfirst',
        title: 'AppFirst',
        description:
          'A production-ready cross-platform mobile app on iOS and Android, built from concept to App Store submission.',
        price: 3890,
        features_json: JSON.stringify([
          'iOS & Android apps (React Native / Flutter)',
          'UX research & high-fidelity UI design',
          'Backend API & database development',
          'Push notification system',
          'App Store & Play Store launch',
          '3-month post-launch warranty',
        ]),
        is_active: true,
      },
      {
        id: 'brandforge',
        title: 'BrandForge',
        description:
          'Strategic brand identity that positions your business with authority and visual clarity across every physical and digital touchpoint.',
        price: 590,
        features_json: JSON.stringify([
          'Brand strategy & positioning workshop',
          'Primary + secondary logo suite',
          'Full color & typography system',
          'Brand style guide (50+ pages)',
          'Business card & letterhead templates',
          'Social media profile & cover templates',
        ]),
        is_active: true,
      },
      {
        id: 'storeengine',
        title: 'StoreEngine',
        description:
          'A fully built, conversion-optimized eCommerce platform — product catalog, secure payment gateways, and logistics integration ready to sell.',
        price: 1990,
        features_json: JSON.stringify([
          'Custom WooCommerce or Shopify store',
          'Up to 200 product listings setup',
          'Payment gateway integration (Stripe, PayPal, etc.)',
          'Inventory & order management system',
          'Shipping & logistics integration',
          '3-month SEO + CRO foundation',
        ]),
        is_active: true,
      },
      {
        id: 'smartconnect',
        title: 'SmartConnect (IoT)',
        description:
          'A turnkey IoT deployment for agricultural, industrial, or commercial environments — hardware setup to live telemetry monitoring dashboard.',
        price: 0,
        features_json: JSON.stringify([
          'Site survey & sensor placement mapping',
          'Hardware procurement & installation',
          'Real-time monitoring web dashboard',
          'Alert & notification system',
          '12-month hardware warranty',
          'Cloud data storage (1 year included)',
        ]),
        is_active: true,
      },
      {
        id: 'staff-augmentation',
        title: 'Staff Augmentation',
        description:
          'Scale your development capacity immediately. Add mid-to-senior frontend developers, backend specialists, or DevOps leads to your daily standups.',
        price: 0,
        features_json: JSON.stringify([
          'Vetted senior & lead developers',
          'Flexible models (Full-Time or Hourly)',
          'Daily communication in Slack/Jira',
          'Zaynco HR & payroll handling',
          'Direct code access & push rights',
          'Developer replacement guarantees',
        ]),
        is_active: true,
      },
      {
        id: 'dpp',
        title: 'DPP Compliance',
        description:
          'End-to-end Digital Product Passport implementation compliant with EU Ecodesign (ESPR) mandates — registry APIs to secure consumer-facing passports.',
        price: 0,
        features_json: JSON.stringify([
          'ESPR compliance auditing checks',
          'GS1 Digital Link URL resolvers',
          'Multi-language digital passports',
          'REST APIs for ERP & PIM systems',
          'Secure supply chain databases',
          'QR code, RFID, and NFC integrations',
        ]),
        is_active: true,
      },
    ];

    for (const prod of realProducts) {
      await db.insert(products).values(prod);
    }

    // 4. Seed Pages — full editable content for all frontend pages (upsert)
    await seedAllPages();

    console.log('🎉 Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
