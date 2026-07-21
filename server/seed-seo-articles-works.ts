import { db } from './db';
import { articles, works } from '../src/db/schema';
import { eq } from 'drizzle-orm';
import * as crypto from 'crypto';

const SEEDED_ARTICLES = [
  {
    id: crypto.randomUUID(),
    slug: 'glassmorphism-depth',
    title: 'Designing for the Next Generation: Glassmorphism and Depth in Web UI',
    category: 'Design',
    excerpt:
      'Explore how translucent layers, dynamic backdrop blur filters, and subtle neon glows establish high-fidelity depth hierarchies in modern interfaces.',
    date: 'July 2, 2026',
    read_time: '5 min read',
    author_name: 'Justina Marcinkutė',
    author_role: 'Head of UI/UX',
    author_img:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces&auto=format',
    image:
      'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=500&fit=crop&auto=format',
    content_json: [
      `<h2>Introduction to Spatial Depth in Interfaces</h2>
<p>Depth is one of the most natural cues our brains use to navigate the physical world. In UI/UX design, translating physical spatial coordinates onto a flat two-dimensional digital screen has historically relied on drop shadows. However, with modern GPU rendering engine performance, we can build sophisticated depth hierarchies using Glassmorphism.</p>
<h2>The Foundations of Glassmorphic Design</h2>
<p>At its core, Glassmorphism leverages CSS backdrop-filter blur properties, translucent background fills, and high-contrast borders to mimic physical refractive glass floating in three-dimensional space. This technique does not just look beautiful; it provides visual anchors that help users distinguish floating overlays from flat grid layouts.</p>
<h3>Three Essential Rules for Premium Depth Layouts</h3>
<ul>
  <li><strong>Contrast Borders:</strong> A glassmorphic card must have a subtle, double-sided border. We use a top/left border gradient that matches the background accent light, and a bottom/right border that blends with dark shadows. This mimics light refractiveness.</li>
  <li><strong>Restrained Backdrop Blur:</strong> Extreme blurs can tax GPU layers, causing scroll lag. Keep your blurs between 10px and 24px and selectively apply will-change: transform to heavy layers to bypass CPU bottlenecks.</li>
  <li><strong>Micro-Animations:</strong> Floating elements should respond to hover by shifting translation properties along Z-axes. By adding slight scale modifications and perspective tilts, you make the viewport feel alive.</li>
</ul>`,
    ],
    is_active: true,
    seo_title: 'Glassmorphism and Depth in Web UI | Zaynco Design Studio',
    seo_desc:
      'Explore how translucent layers, dynamic backdrop blur filters, and neon glows establish high-fidelity depth hierarchies in modern interfaces.',
    canonical_url: 'https://zaynco.com/articles/glassmorphism-depth',
    og_title: 'Glassmorphism and Depth in Web UI | Zaynco Design Studio',
    og_desc:
      'Explore how translucent layers, dynamic backdrop blur filters, and neon glows establish high-fidelity depth hierarchies in modern interfaces.',
    og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
    og_image_alt: 'Glassmorphism and depth in modern web UI design illustration',
    focus_keyword: 'glassmorphism depth',
    robots: 'index, follow',
  },
  {
    id: crypto.randomUUID(),
    slug: 'laravel-vs-node',
    title: 'Laravel vs Node.js: Selecting the Right Backend for Scale in 2026',
    category: 'Technology',
    excerpt:
      'An engineering-focused comparison assessing architectural constraints, ORM productivity, and WebSocket transaction performance in digital systems.',
    date: 'June 15, 2026',
    read_time: '8 min read',
    author_name: 'Tanvir Ahmed',
    author_role: 'Head of Technology',
    author_img:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces&auto=format',
    image:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format',
    content_json: [
      `<h2>Choosing the Right Stack for Core Operations</h2>
<p>Selecting a backend framework is never about finding the absolute best technology. It is about matching your requirements, delivery milestones, and developer resources to the core technical design of a framework.</p>
<h2>Laravel: The Enterprise Framework for Structured Scale</h2>
<p>Laravel remains the industry standard for structured, reliable application development. Its built-in Eloquent ORM, database migration system, robust queue drivers, and modular packages allow teams to ship complex features with absolute certainty. When building CRM portals, administrative systems, or billing engines, Laravel's security standards prevent critical data errors.</p>
<h2>Node.js: High-Performance Event-Driven Systems</h2>
<p>Node.js excels in event-driven, high-concurrency environments. If your application relies on real-time messaging, continuous telemetry streaming, or handling thousands of WebSocket connections, Node's non-blocking I/O loop is unmatched in efficiency.</p>
<h3>Zaynco's Hybrid Architecture Recommendation</h3>
<p>At Zaynco, we often combine the two: a secure Laravel core handling user registration, billing, and transactional relational data, coupled with a Node.js microservice cluster managing real-time notifications and telemetry data. This hybrid architecture delivers the best of both worlds.</p>`,
    ],
    is_active: true,
    seo_title: 'Laravel vs Node.js: Best Backend Stack for Scale in 2026',
    seo_desc:
      'A comprehensive backend engineering comparison of Laravel and Node.js for scalability, performance, and API delivery in 2026.',
    canonical_url: 'https://zaynco.com/articles/laravel-vs-node',
    og_title: 'Laravel vs Node.js: Best Backend Stack for Scale in 2026',
    og_desc:
      'A comprehensive backend engineering comparison of Laravel and Node.js for scalability, performance, and API delivery in 2026.',
    og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
    og_image_alt: 'Laravel vs Node.js backend comparison illustration',
    focus_keyword: 'laravel vs node',
    robots: 'index, follow',
  },
  {
    id: crypto.randomUUID(),
    slug: 'core-web-vitals-seo',
    title: 'Why Core Web Vitals are the Single Most Critical SEO Factor',
    category: 'Strategy',
    excerpt:
      'How Largest Contentful Paint (LCP) and Interaction to Next Paint (INP) scores translate directly into user conversions and Google keyword rankings.',
    date: 'May 28, 2026',
    read_time: '6 min read',
    author_name: 'Zayn Rahman',
    author_role: 'Co-Founder & CEO',
    author_img:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces&auto=format',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format',
    content_json: [
      `<h2>Speed, Experience, and Organic Google Visibility</h2>
<p>A beautiful website is useless if nobody sees it, and a fast-loading website is useless if it does not convert. In 2026, user experience and search ranking are inextricably linked through Google's Core Web Vitals framework.</p>
<h2>Metrics that Matter: LCP and INP</h2>
<p>Google's search algorithm prioritizes sites that respond instantly. Metrics like Largest Contentful Paint (LCP) measure how fast the primary layout renders, while Interaction to Next Paint (INP) gauges overall user responsiveness during input cycles. If your page takes more than 2.5 seconds to load, you are actively losing half of your organic mobile traffic.</p>
<h3>Business Revenue Impact of Load Speed</h3>
<p>Our research shows a direct correlation: for every 100ms decrease in page load speed, our e-commerce clients saw a 4.5% lift in checkout conversion rates. Performance optimization is no longer just a technical detail — it is a direct driver of corporate revenue.</p>`,
    ],
    is_active: true,
    seo_title: 'Why Core Web Vitals are the Single Most Critical SEO Factor',
    seo_desc:
      'Learn how Largest Contentful Paint (LCP) and Interaction to Next Paint (INP) scores translate directly into Google rankings.',
    canonical_url: 'https://zaynco.com/articles/core-web-vitals-seo',
    og_title: 'Why Core Web Vitals are the Single Most Critical SEO Factor',
    og_desc:
      'Learn how Largest Contentful Paint (LCP) and Interaction to Next Paint (INP) scores translate directly into Google rankings.',
    og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
    og_image_alt: 'Core Web Vitals SEO speed performance stats graph',
    focus_keyword: 'core web vitals',
    robots: 'index, follow',
  },
  {
    id: crypto.randomUUID(),
    slug: 'scaling-iot-agriculture',
    title: 'Scaling IoT: Building Secure Dashboards for Industrial Agriculture',
    category: 'Technology',
    excerpt:
      'A deep dive into sensor firmware optimizations, MQTT messaging security, and time-series database indexing for telemetry networks.',
    date: 'April 12, 2026',
    read_time: '10 min read',
    author_name: 'Tanvir Ahmed',
    author_role: 'Head of Technology',
    author_img:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces&auto=format',
    image:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=500&fit=crop&auto=format',
    content_json: [
      `<h2>Robust Hardware-to-Software Architecture</h2>
<p>IoT engineering requires robust error handling at every layer of the hardware-to-software pipeline. When building dashboards for agricultural operations, sensors operate in extreme environments where packet loss is the norm.</p>
<h2>Edge Processing and Messaging Protocols</h2>
<p>Our architecture uses ESP32 nodes running optimized C++ firmware. Data is batched and queued in local flash memory before being transmitted over a secure TLS-encrypted MQTT pipeline. If a local gateway drops offline, the sensors store records until connectivity resumes, ensuring zero telemetry loss.</p>
<h3>Time-Series Data Management</h3>
<p>On the software side, processing millions of continuous rows requires time-series database indices. By implementing InfluxDB for sensory logs and caching aggregate metrics in Redis, our dashboard loads immediately, giving farmers split-second visibility into soil moisture, climate data, and water flow metrics.</p>`,
    ],
    is_active: true,
    seo_title: 'Scaling IoT Dashboards for Industrial Agriculture | Tech Insights',
    seo_desc:
      'A deep dive into sensor firmware optimizations, MQTT messaging security, and time-series database indexing for telemetry networks.',
    canonical_url: 'https://zaynco.com/articles/scaling-iot-agriculture',
    og_title: 'Scaling IoT Dashboards for Industrial Agriculture | Tech Insights',
    og_desc:
      'A deep dive into sensor firmware optimizations, MQTT messaging security, and time-series database indexing for telemetry networks.',
    og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
    og_image_alt: 'Scaling IoT agricultural dashboards data telemetry network',
    focus_keyword: 'scaling iot',
    robots: 'index, follow',
  },
  {
    id: crypto.randomUUID(),
    slug: 'dpp-espr-compliance',
    title: 'Understanding the ESPR: How to Prepare for Digital Product Passports',
    category: 'Strategy',
    excerpt:
      'A comprehensive guide outlining the Ecodesign for Sustainable Products Regulation (ESPR) compliance roadmap, sector priorities, and data carrier standards.',
    date: 'July 5, 2026',
    read_time: '8 min read',
    author_name: 'Nakib Uz Zaman',
    author_role: 'Founder & CEO',
    author_img:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces&auto=format',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format',
    content_json: [
      `<h2>The Circular Economy Framework</h2>
<p>The Ecodesign for Sustainable Products Regulation (ESPR), adopted by the European Union, establishes a new framework to make physical products sold in the EU more circular, energy-efficient, and sustainable. At the heart of this framework is the Digital Product Passport (DPP).</p>
<h2>What is a Digital Product Passport?</h2>
<p>A DPP is a digital record linked via QR codes or NFC tags that details a product’s composition, repairability, and carbon footprint. It bridges the physical product and its digital identity, making critical lifecycle data accessible to consumers, regulators, and recyclers.</p>
<h3>Four Implementation Pillars for ESPR Readiness</h3>
<ol>
  <li><strong>Conduct a Readiness Audit:</strong> Assess which of your product categories fall under the early-phase priority list (batteries, textiles, tyres, or electronics) and identify the relevant delegated acts.</li>
  <li><strong>Formulate Data Pipelines:</strong> Coordinate with supply chain partners to collect accurate material transparency files, chemicals of concern databases, and carbon lifecycle metrics.</li>
  <li><strong>Implement GS1 Digital Links:</strong> Do not use standard URLs in QR codes. The GS1 Digital Link standard formats identification data (GTINs) directly inside the URL structure, enabling compatibility with existing POS scanners.</li>
  <li><strong>Integrate with ERP Systems:</strong> Automate passport generation using APIs. Connecting product databases directly to your DPP registry scales compliance and reduces overhead.</li>
</ol>`,
    ],
    is_active: true,
    seo_title: 'Digital Product Passports: ESPR Compliance Roadmap 2026',
    seo_desc:
      'A comprehensive guide outlining the Ecodesign for Sustainable Products Regulation (ESPR) compliance roadmap and data standards.',
    canonical_url: 'https://zaynco.com/articles/dpp-espr-compliance',
    og_title: 'Digital Product Passports: ESPR Compliance Roadmap 2026',
    og_desc:
      'A comprehensive guide outlining the Ecodesign for Sustainable Products Regulation (ESPR) compliance roadmap and data standards.',
    og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
    og_image_alt: 'Digital Product Passports circular economy compliance setup',
    focus_keyword: 'espr compliance',
    robots: 'index, follow',
  },
  {
    id: crypto.randomUUID(),
    slug: 'gs1-digital-link-dpp',
    title: 'GS1 Digital Link: The Global Standard for Product Passports',
    category: 'Technology',
    excerpt:
      'How GS1 Digital Link QR codes translate product identifiers into web-addressable gateways, enabling dual-purpose point-of-sale scanning and DPP access.',
    date: 'June 22, 2026',
    read_time: '6 min read',
    author_name: 'Riashad Noor',
    author_role: 'Chief Technology Officer',
    author_img:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces&auto=format',
    image:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format',
    content_json: [
      `<h2>Merging Checkout and Consumer Engagement</h2>
<p>For decades, barcode scanning has been locked in two separate worlds: the 1D UPC/EAN barcode scanned at retail registers, and the 2D QR code scanned by consumers for marketing information. The GS1 Digital Link standard changes everything by combining both functions into a single 2D code.</p>
<h2>Why GS1 Digital Link is Essential for DPP</h2>
<p>With the European Union mandating Digital Product Passports, businesses must choose a reliable, globally recognized carrier system. GS1 Digital Link QR codes are the clear answer. They encode the Global Trade Item Number (GTIN) directly into a standardized web URL format.</p>
<h3>Dual Purpose Checkout and Information Gateways</h3>
<p>This allows the code to serve a dual purpose: a scanner at the retail checkout parses the GTIN for inventory and payment, while a consumer scanning with a smartphone is redirected to the product's Digital Product Passport web interface.</p>
<p>Building these systems requires structured redirect engines and high-availability URL resolvers. At Zaynco, we specialize in deploying robust GS1 redirect frameworks that integrate with PIM systems, ensuring zero downtime and instant compliance.</p>`,
    ],
    is_active: true,
    seo_title: 'GS1 Digital Link: Global Standard for Product Passports | Tech',
    seo_desc:
      'How GS1 Digital Link QR codes translate product identifiers into web addressable gateways, enabling dual-purpose retail point-of-sale scanning.',
    canonical_url: 'https://zaynco.com/articles/gs1-digital-link-dpp',
    og_title: 'GS1 Digital Link: Global Standard for Product Passports | Tech',
    og_desc:
      'How GS1 Digital Link QR codes translate product identifiers into web addressable gateways, enabling dual-purpose retail point-of-sale scanning.',
    og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
    og_image_alt: 'GS1 Digital Link QR code scanning illustration',
    focus_keyword: 'gs1 digital link',
    robots: 'index, follow',
  },
];

const SEEDED_WORKS = [
  {
    id: crypto.randomUUID(),
    slug: 'claris',
    title: 'Claris Financial Analytics Platform',
    category: 'Web',
    client: 'Claris Inc, USA',
    tagline:
      'High-performance trading dashboard rendering millions of data points per second with latency under 100ms.',
    accent: '#8B5CF6',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format',
    challenge:
      'Claris needed to display real-time transaction logs, predictive analytics charts, and global telemetry data to brokers. The legacy stack choked under heavy data feeds.',
    solution:
      'We engineered a clean React dashboard utilizing WebGL-accelerated chart pipelines and WebSockets streams, backed by a cluster of Node.js telemetry nodes.',
    metrics_json: ['100ms telemetry speed', '99.99% uptime', '+24% user session time'],
    outcomes_json: [
      'Optimized canvas rendering to process 10,000 updates/sec at a steady 60fps.',
      'Replaced standard REST polling with unified WebSockets streams.',
      'Achieved a 70% decrease in network data payload size.',
    ],
    tech_used_json: ['React', 'Node.js', 'WebSockets', 'Recharts', 'AWS Fargate', 'Redis'],
    order_index: 0,
    is_active: true,
    seo_title: 'Claris Financial Analytics Platform | Zaynco Case Study',
    seo_desc:
      'How we built a WebGL-accelerated real-time trading dashboard for Claris Inc, processing millions of points with low latency.',
    canonical_url: 'https://zaynco.com/works/claris',
    og_title: 'Claris Financial Analytics Platform | Zaynco Case Study',
    og_desc:
      'How we built a WebGL-accelerated real-time trading dashboard for Claris Inc, processing millions of points with low latency.',
    og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
    og_image_alt: 'Claris trading analytics dashboard screenshot',
    focus_keyword: 'claris case study',
    robots: 'index, follow',
  },
  {
    id: crypto.randomUUID(),
    slug: 'smartagro',
    title: 'SmartAgro Automation System',
    category: 'IoT',
    client: 'Agriculture Ministry, LT',
    tagline:
      'Automated sensor mesh and monitoring platform built for large-scale agricultural greenhouses.',
    accent: '#F97316',
    image:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format',
    challenge:
      'Monitoring agricultural parameters across remote greenhouses without cellular coverage, while ensuring fail-safe irrigation triggers.',
    solution:
      'Deployed an ESP32-based mesh sensor network transmitting data via local LoRa gateways and MQTT protocols, managed by a centralized React monitoring system.',
    metrics_json: ['-35% labor costs', '+18% crop yields', '0% telemetry loss'],
    outcomes_json: [
      'Built custom offline-first firmware with local logging.',
      'Automated drip-irrigation controls, reducing manual errors.',
      'Delivered real-time telemetry dashboards.',
    ],
    tech_used_json: ['ESP32 Firmware', 'MQTT Broker', 'React', 'Grafana', 'InfluxDB'],
    order_index: 1,
    is_active: true,
    seo_title: 'SmartAgro IoT Automation System | Zaynco Case Study',
    seo_desc:
      'Deploying a low-power ESP32 sensor mesh and irrigation automation platform for industrial greenhouses in Lithuania.',
    canonical_url: 'https://zaynco.com/works/smartagro',
    og_title: 'SmartAgro IoT Automation System | Zaynco Case Study',
    og_desc:
      'Deploying a low-power ESP32 sensor mesh and irrigation automation platform for industrial greenhouses in Lithuania.',
    og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
    og_image_alt: 'SmartAgro IoT sensor mesh deployment setup',
    focus_keyword: 'smartagro iot',
    robots: 'index, follow',
  },
  {
    id: crypto.randomUUID(),
    slug: 'turi',
    title: 'Turi Travel Companion App',
    category: 'Mobile',
    client: 'Turi Travel, Vilnius',
    tagline:
      'Offline-first mobile application tracking tourist itineraries and routing without internet connectivity.',
    accent: '#00E8FF',
    image:
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=500&fit=crop&auto=format',
    challenge:
      'Providing tourist routing, point-of-interest suggestions, and custom maps in rural regions where internet connectivity is unavailable.',
    solution:
      'Developed a cross-platform React Native app caching geographic tiles locally using a light SQLite synchronization protocol.',
    metrics_json: ['4.8★ app rating', '2M+ itineraries', '-60% crash reports'],
    outcomes_json: [
      'Configured automatic tile compression, keeping local map storage under 80MB.',
      'Implemented asynchronous state syncing.',
      'Achieved a 99.9% crash-free session rate.',
    ],
    tech_used_json: ['React Native', 'Expo', 'SQLite', 'Leaflet Maps', 'Firebase Sync'],
    order_index: 2,
    is_active: true,
    seo_title: 'Turi Travel Mobile App Case Study | Zaynco Solutions',
    seo_desc:
      'Creating an offline-first cross-platform travel app with offline map tiles caching and asynchronous database sync.',
    canonical_url: 'https://zaynco.com/works/turi',
    og_title: 'Turi Travel Mobile App Case Study | Zaynco Solutions',
    og_desc:
      'Creating an offline-first cross-platform travel app with offline map tiles caching and asynchronous database sync.',
    og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
    og_image_alt: 'Turi Travel application screenshots showing itineraries',
    focus_keyword: 'turi travel app',
    robots: 'index, follow',
  },
];

async function seedSeoArticlesWorks() {
  console.log('🌱 Seeding Articles and Works with 100% SEO data...');
  try {
    // 1. Delete and insert articles
    await db.delete(articles);
    for (const art of SEEDED_ARTICLES) {
      await db.insert(articles).values(art);
    }
    console.log(`  ✓ Seeded ${SEEDED_ARTICLES.length} articles.`);

    // 2. Delete and insert works
    await db.delete(works);
    for (const work of SEEDED_WORKS) {
      await db.insert(works).values(work);
    }
    console.log(`  ✓ Seeded ${SEEDED_WORKS.length} case studies / works.`);

    console.log('✅ Successfully completed Articles & Works B2B SEO seeding!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to seed:', err);
    process.exit(1);
  }
}

seedSeoArticlesWorks();
