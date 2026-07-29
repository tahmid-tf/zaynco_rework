/**
 * seed-pages.ts  –  Seeds all frontend pages with full editable content
 * Run: npx ts-node -e "require('./server/seed-pages.ts')"
 *   or: npx tsx server/seed-pages.ts
 */
import { db } from './db';
import { pages } from '../src/db/schema';
import { eq } from 'drizzle-orm';
import * as crypto from 'crypto';

interface PageSeed {
  slug: string;
  title: string;
  seo_title: string;
  seo_desc: string;
  is_published: boolean;
  content_json: Record<string, any>;
}

const ALL_PAGES: PageSeed[] = [
  {
    slug: 'home',
    title: 'Home',
    seo_title: 'Zaynco Solutions | Software Engineering & Digital Agency',
    seo_desc:
      'Zaynco is a full-stack digital agency engineering scalable web platforms, mobile apps, industrial IoT systems, and performance marketing worldwide.',
    is_published: true,
    content_json: {
      hero: {
        label: 'Home',
        title_lines: ['We Engineer', 'High-Performance', 'Digital Products.'],
        subtitle:
          'Zaynco is a transnational software engineering and digital agency. We combine robust system architecture, premium interactive design, and performance growth strategy to build platforms that scale.',
        cta_primary: { label: 'View Services', url: '/services' },
        cta_secondary: { label: 'View Packages', url: '/products' },
        poster: '/hero-poster.jpg',
        rotating_lines: [
          {
            text: 'Systems That Scale.',
            gradient: 'linear-gradient(135deg, #2776ea 0%, #00E8FF 100%)',
          },
          {
            text: 'Marketing That Converts.',
            gradient: 'linear-gradient(135deg, #FF5E62 0%, #FF9966 100%)',
          },
          {
            text: 'Devices That Connect.',
            gradient: 'linear-gradient(135deg, #F2994A 0%, #F2C94C 100%)',
          },
          {
            text: 'Brands That Stick.',
            gradient: 'linear-gradient(135deg, #A855F7 0%, #EC4899 100%)',
          },
          {
            text: 'Data You Can Trust.',
            gradient: 'linear-gradient(135deg, #11B981 0%, #34D399 100%)',
          },
          {
            text: 'Products That Comply.',
            gradient: 'linear-gradient(135deg, #0D9488 0%, #2DD4BF 100%)',
          },
        ],
        rotation_interval: 5000,
      },
      services_preview: {
        label: 'What We Do',
        h2_lines: ['Services That Move', 'Businesses Forward'],
        desc: 'End-to-end digital solutions — from strategy through execution. Crafted by specialists, delivered with precision.',
        link_label: 'View Services',
      },
      about: {
        label: 'About Zaynco',
        h2_lines: ['Transparency, Trust,', 'and Results.'],
        p1: '<p>Zaynco Solutions is a global-first software engineering and digital agency. Operating with a fully integrated, distributed cross-border model, we deploy premium technology solutions for enterprise clients and scaling brands across North America, Europe, and Asia.</p>',
        p2: '<p>By leveraging async-first communication pipelines, strict compliance standards, and unified development frameworks, we serve as an agile, borderless technology partner that adapts to your time zone.</p>',
        value_chips: ['Transparency', 'Persistence', 'Mutual Trust', 'Integrity'],
        image: '/img/home-about.webp',
        card: {
          title: 'Global-First Operations',
          sub: 'Distributed teams serving clients worldwide',
        },
      },
      stats: [
        { end: 120, suffix: '+', label: 'Projects Delivered' },
        { end: 99, suffix: '%+', label: 'Client Retention' },
        { end: 50, suffix: '+', label: 'Happy Clients' },
        { end: 18, suffix: '-Hour', label: 'Daily Coverage' },
      ],
      countries: {
        label: 'Global Footprint',
        h2: 'Countries We Worked In',
        intro:
          'Delivering high-performance software engineering, enterprise portals, and product solutions across international borders.',
        items: [
          { name: 'Canada', flag: 'https://flagcdn.com/w160/ca.png' },
          { name: 'United Kingdom', flag: 'https://flagcdn.com/w160/gb.png' },
          { name: 'France', flag: 'https://flagcdn.com/w160/fr.png' },
          { name: 'Finland', flag: 'https://flagcdn.com/w160/fi.png' },
          { name: 'Scotland', flag: 'https://flagcdn.com/w160/gb-sct.png' },
          { name: 'United States', flag: 'https://flagcdn.com/w160/us.png' },
          { name: 'Australia', flag: 'https://flagcdn.com/w160/au.png' },
          { name: 'Denmark', flag: 'https://flagcdn.com/w160/dk.png' },
          { name: 'Dubai (UAE)', flag: 'https://flagcdn.com/w160/ae.png' },
          { name: 'Kuwait', flag: 'https://flagcdn.com/w160/kw.png' },
          { name: 'Saudi Arabia', flag: 'https://flagcdn.com/w160/sa.png' },
        ],
      },
      process: {
        label: 'How We Work',
        h2_lines: ['A Process Built', 'for Results'],
        desc: 'Four proven phases that take your idea from first concept to a digital product and a growth engine — one that performs, converts, and keeps improving long after launch.',
        steps: [
          {
            num: '01',
            title: 'Discovery & Strategy',
            desc: 'We explore your goals, users, requirements, and technical needs to define a clear product roadmap and scalable foundation.',
          },
          {
            num: '02',
            title: 'UX, UI & System Design',
            desc: 'We map user journeys, design intuitive interfaces, and plan the technical architecture needed to bring the product to life.',
          },
          {
            num: '03',
            title: 'Agile Development',
            desc: 'Our engineering team builds your product in focused development cycles, with regular reviews, testing, and visible progress.',
          },
          {
            num: '04',
            title: 'Testing & Launch',
            desc: 'We thoroughly test performance, usability, security, and compatibility before deploying your product with a structured launch process.',
          },
          {
            num: '05',
            title: 'Optimize & Scale',
            desc: 'After launch, we monitor performance, improve the product, and evolve its infrastructure and features as your business grows.',
          },
        ],
        principles: [
          {
            title: 'Secure by Design',
            desc: 'Every build starts with security in mind — protecting the platform, the customer data it collects, and the campaigns that drive people to it. Trust isn’t a feature we add later; it’s built in from the first line of code and the first ad we run.',
          },
          {
            title: 'Quality at Every Release',
            desc: 'Before anything goes live, we hold the code and the message to the same standard. A feature that works and a campaign that converts both go through real review — tested, refined, and proven, never just shipped and hoped for.',
          },
          {
            title: 'Built to Scale',
            desc: 'We engineer systems that grow with you — architecture that handles more users, more data, more demand — and we build marketing the same way: SEO, content, and campaigns designed to compound, not just perform once and plateau.',
          },
          {
            title: 'Clear at Every Step',
            desc: 'You always know where things stand. Development milestones and marketing performance, reported the same way — plainly, on a schedule you can count on. No black boxes on either side of the work.',
          },
        ],
      },
      tech_stack: {
        label: 'Technology Stack',
        h2_lines: ['The Engine Behind', 'Our Platforms'],
        desc: 'Curated, enterprise-grade frameworks selected for optimal security, execution speed, and global scalability.',
        categories: [
          { id: 'all', label: 'All' },
          { id: 'frontend', label: 'Frontend' },
          { id: 'backend', label: 'Backend' },
          { id: 'mobile', label: 'Mobile Apps' },
          { id: 'database', label: 'Database' },
          { id: 'analytics', label: 'Analytics' },
          { id: 'ai', label: 'AI' },
          { id: 'marketing', label: 'Digital Marketing' },
        ],
        items: [
          { name: 'React', categories: 'frontend', color: '#61DAFB' },
          { name: 'Node.js', categories: 'backend', color: '#339933' },
          { name: 'TypeScript', categories: 'frontend', color: '#3178C6' },
          { name: 'PostgreSQL', categories: 'database', color: '#336791' },
          { name: 'Flutter', categories: 'mobile', color: '#02569B' },
          { name: 'OpenAI', categories: 'ai', color: '#00A27E' },
          { name: 'Google Analytics', categories: 'analytics', color: '#E37400' },
          { name: 'Google Ads', categories: 'marketing', color: '#4285F4' },
        ],
      },
      cta: {
        label: 'Ready to Start?',
        h2_lines: ["Let's Create Something", 'Great Together'],
        desc: "Share your vision with us. We'll shape it into a digital product that outperforms, outlasts, and outshines.",
        buttons: [
          { label: 'Build Your Project Brief', url: '/brief' },
          { label: 'Our Company Profile', url: '/profile' },
        ],
      },
      contact: {
        label: 'Get In Touch',
        h2: "Let's Talk",
        brief_link: { label: 'Use Project Brief Builder', url: '/brief' },
        offices: [
          {
            h: 'Bangladesh HQ',
            a: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur, Dhaka-1207, Bangladesh',
          },
          { h: 'European Office', a: 'Girulių g. 5, LT-12124, Vilnius, Lithuania' },
        ],
        phone: '+88-017-0175-4390',
        email: 'hello@zaynco.com',
        image: '/img/home-contact.webp',
      },
    },
  },
  {
    slug: 'about',
    title: 'About',
    seo_title: 'About Us | Zaynco Solutions',
    seo_desc:
      'Learn who we are, our values, and the team behind Zaynco — a digital agency focused on quality and results.',
    is_published: true,
    content_json: {
      hero: {
        label: 'About Zaynco',
        title_lines: ['Designing, Building & Growing Digital Products With', 'Clarity, Craft & Trust'],
        subtitle:
          'Zaynco is a full-stack digital partner for ambitious businesses worldwide — engineering, design, and marketing working as one team to build scalable platforms, mobile apps, and industrial IoT systems that perform.',
      },
      credentials: {
        title: 'Our Business Credentials',
        desc: 'Explore our core capabilities, detailed organogram, verified client testimonials, and industry technology methodologies in our official 2026 Company Profile.',
        button_label: 'View Our Credentials',
        button_url: '/profile',
      },
      stats: [
        { end: 120, suffix: '+', label: 'Projects Delivered' },
        { end: 8, suffix: '+', label: 'Years of Excellence' },
        { end: 50, suffix: '+', label: 'Happy Clients' },
        { end: 2, suffix: '', label: 'Global Hubs' },
      ],
      countries: {
        label: 'Global Footprint',
        h2: 'Countries We Worked In',
        intro:
          'Delivering high-performance software engineering, enterprise portals, and product solutions across international borders.',
        items: [
          { name: 'Canada', flag: 'https://flagcdn.com/w160/ca.png' },
          { name: 'United Kingdom', flag: 'https://flagcdn.com/w160/gb.png' },
          { name: 'France', flag: 'https://flagcdn.com/w160/fr.png' },
          { name: 'Finland', flag: 'https://flagcdn.com/w160/fi.png' },
          { name: 'Scotland', flag: 'https://flagcdn.com/w160/gb-sct.png' },
          { name: 'United States', flag: 'https://flagcdn.com/w160/us.png' },
          { name: 'Australia', flag: 'https://flagcdn.com/w160/au.png' },
          { name: 'Denmark', flag: 'https://flagcdn.com/w160/dk.png' },
          { name: 'Dubai (UAE)', flag: 'https://flagcdn.com/w160/ae.png' },
          { name: 'Kuwait', flag: 'https://flagcdn.com/w160/kw.png' },
          { name: 'Saudi Arabia', flag: 'https://flagcdn.com/w160/sa.png' },
        ],
      },
      values: {
        label: 'Our Core Values',
        h2: 'How We Work and Deliver',
        intro:
          "Our values aren't slogans we post on a wall — they represent the actual operational principles we hold ourselves to every day.",
        items: [
          {
            title: 'Transparency',
            desc: 'Clear communication from day one. We keep scope, timelines, costs, and progress visible, so you always know where your project stands.',
          },
          {
            title: 'Engineering Excellence',
            desc: 'We build beyond the quick fix. Every solution is designed for performance, security, maintainability, and long-term scale.',
          },
          {
            title: 'Ownership',
            desc: 'We treat your product like our own. We take responsibility for challenges, decisions, and delivery instead of simply completing assigned tasks.',
          },
          {
            title: 'Long-Term Partnership',
            desc: 'We build for what comes next. From launch to future growth, we stay focused on creating technology that evolves with your business.',
          },
        ],
      },
      story: {
        label: 'Our Story',
        h2: 'The Evolution of Zaynco Solutions',
        intro:
          'From a collaborative of engineering specialists to an integrated transnational agency, we continue to design, build, and scale mission-critical systems and digital product ecosystems.',
        metric_chips: [
          { value: '2018', label: 'Founding roots' },
          { value: '2', label: 'Active Hubs' },
          { value: '50+', label: 'Deployments' },
          { value: '100%', label: 'SLA Delivery' },
        ],
        timeline: [
          {
            phase: 'Phase 01',
            icon: 'Award',
            title: 'Foundations in Systems Engineering',
            desc: '<p>We began as an engineering collective specialising in custom APIs, cloud optimisation, and high-performance backend systems. This foundation shaped our reputation for solving complex technical challenges and delivering reliable, scalable solutions.</p>',
          },
          {
            phase: 'Phase 02',
            icon: 'Users',
            title: 'Building Our Dhaka Engineering Hub',
            desc: '<p>We established our core engineering hub in Dhaka, bringing together specialists in systems architecture, UX/UI, and full-stack development. This expanded our ability to support growing B2B and B2C businesses as a long-term technology partner.</p>',
          },
          {
            phase: 'Phase 03',
            icon: 'Briefcase',
            title: 'Productisation & Hybrid Service Model',
            desc: '<p>We evolved beyond traditional consulting into a hybrid service and product model. By developing reusable engineering frameworks and scalable SaaS solutions such as LaunchKit, we streamlined delivery and reduced time-to-market for new digital products.</p>',
          },
          {
            phase: 'Phase 04',
            icon: 'Shield',
            title: 'Global Expansion & Scale',
            desc: '<p>We expanded internationally with a European presence in Vilnius, Lithuania, supporting clients across Europe, Asia, and North America. Today, our distributed teams combine regional expertise to build high-performance software, IoT networks, and scalable digital platforms.</p>',
          },
        ],
      },
      team: {
        label: 'Leadership & Tech Leads',
        h2: 'Meet the Team',
        intro:
          'A collaborative, cross-border team combining business strategy, technical architecture, and interactive design.',
        members: [
          {
            name: 'Nakib Zaman',
            role: 'Founder & CEO',
            bio: 'Visionary founder and technology executive leading strategic growth, B2B partnerships, and product innovation.',
            img: '/uploads/team/nakib-zaman-jpg.webp',
            location: 'Dhaka Hub',
          },
          {
            name: 'Riashad Noor',
            role: 'Co-Founder & CTO',
            bio: 'Chief architect directing cloud infrastructure, software engineering, enterprise systems, and product development.',
            img: '/uploads/riashad-noor-headshot-2-31e7a6.webp',
            location: 'Dhaka Hub',
          },
          {
            name: 'Md. Khalid Hossain',
            role: 'Head of Business',
            bio: 'Business development leader driving international client relations, market expansion, and strategic B2B accounts.',
            img: '/uploads/team/riashad-noor-jpg.webp',
            location: 'Dhaka Hub',
          },
          {
            name: 'Monirul Islam',
            role: 'Head of Brand & Marketing',
            bio: 'Brand and digital marketing strategist overseeing search optimization, campaign performance, and corporate identity.',
            img: '/uploads/team/khalid-hossain-jpg.webp',
            location: 'Dhaka Hub',
          },
          {
            name: 'Hasibul Hasan Shanto',
            role: 'Admin & Commercial',
            bio: 'Commercial and operations specialist managing administrative compliance, vendor procurement, and project logistics.',
            img: '/uploads/shnato-5c7cd9.webp',
            location: 'Dhaka Hub',
          },
          {
            name: 'Abtahi Rahman',
            role: 'Visualizer & Creative Lead',
            bio: 'Creative designer leading UI/UX design, visual identity concepts, motion design, and digital art direction.',
            img: '/uploads/abtahi-rahman-headshot-de5392.webp',
            location: 'Dhaka Hub',
          },
          {
            name: 'Md. Torikul Islam',
            role: 'Sys & Dev Ops Engineer',
            bio: 'DevOps specialist managing automated deployment pipelines, cloud infrastructure, Docker, and Kubernetes clusters.',
            img: '/uploads/rehatur-rahman-38fd26.webp',
            location: 'Dhaka Hub',
          },
          {
            name: 'Md. Golam Kibria',
            role: 'Embedded System Engineer',
            bio: 'Hardware architect specializing in custom microcontrollers, IoT sensor telemetry networks, and PCB engineering.',
            img: '/uploads/team/monirul-islam-jpg.webp',
            location: 'Dhaka Hub',
          },
        ],
      },
      offices: {
        label: 'Global Operations',
        h2: 'Our Dual Hubs',
        desc: 'By establishing offices in both South Asia and Europe, Zaynco ensures 18 hours of daily operational coverage and robust compliance with EU regulations.',
        points: [
          { text: 'Continuous 18h client support coverage' },
          { text: 'Fully GDPR compliant data architectures' },
        ],
        items: [
          {
            city: 'Dhaka, Bangladesh',
            type: 'HQ & Engineering Hub',
            address: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur, Dhaka-1207, Bangladesh',
            timezone: 'GMT+6 (9:00 AM - 6:00 PM CET)',
            email: 'hello@zaynco.com',
            accent: '#2776ea',
          },
          {
            city: 'Vilnius, Lithuania',
            type: 'EU Operations Hub',
            address: 'Zaynco LLC, Vilnius, Girulių g. 5, LT-12124',
            timezone: 'GMT+3 / GMT+2 (9:00 AM - 6:00 PM CET)',
            email: 'hello@zaynco.com',
            accent: '#00E8FF',
          },
        ],
      },
      cta: {
        label: 'Work With Us',
        h2_lines: ["Let's Build", 'Something Great', 'Together'],
        desc: 'Whether you need to outsource an entire engineering stack, design an interactive interface, or scale your reach, we have the team to make it happen.',
        buttons: [
          { label: 'Start a Project', url: '/#contact' },
          { label: 'Our Company Profile', url: '/profile' },
        ],
      },
    },
  },
  {
    slug: 'services',
    title: 'Services',
    seo_title: 'Our Services | Zaynco Solutions',
    seo_desc:
      "From web design to full-stack development and digital strategy — explore Zaynco's full range of digital services.",
    is_published: true,
    content_json: {
      hero: {
        label: 'Our Services',
        title_lines: ['Everything You Need to', 'Build, Launch & Scale'],
        subtitle:
          'Eight specialist disciplines, working as one integrated team to turn ideas into high-performing digital products and measurable business growth.',
      },
      filters: ['All', 'Development', 'Marketing', 'Design', 'Technology'],
      cta: {
        label: 'Not sure where to start?',
        h2: "Let's talk about your project",
        desc: 'Our team will help you identify the right combination of services for your business goals and budget. No obligation.',
        buttons: [
          { label: 'Start a Project', url: '/brief' },
          { label: 'View Packages', url: '/products' },
        ],
      },
    },
  },
  {
    slug: 'products',
    title: 'Products & Pricing',
    seo_title: 'Pricing & Packages | Zaynco Solutions',
    seo_desc:
      'Transparent, value-based pricing packages for websites, apps, and digital systems. Find the right plan for your business.',
    is_published: true,
    content_json: {
      hero: {
        label: 'Digital Products',
        title_lines: ['Packaged solutions', 'ready to deploy'],
        subtitle:
          "Battle-tested product bundles — each combining Zaynco's best services into a single, predictable engagement. Clear scope, clear pricing, clear outcomes.",
        accent: '#00E8FF',
      },
      value_props: [
        { icon: '⚡', label: 'Fixed Scope', desc: 'Know exactly what you get before you commit.' },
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
      ],
      includes_list: [
        'Dedicated project manager',
        'Weekly progress updates',
        'Source code & asset ownership',
        'Staging environment for review',
        'Post-launch warranty period',
        'Transparent, itemized invoicing',
      ],
      custom: {
        label: 'Need something custom?',
        h2: "We'll build it around you",
        desc: '<p>None of these packages match your exact needs? Our services can be scoped, combined, and priced to fit your unique project — from solo startup to enterprise scale.</p>',
        buttons: [
          { label: 'Request Custom Quote', url: 'mailto:hello@zaynco.com' },
          { label: 'Browse Services', url: '/services' },
        ],
      },
      faq: [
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
      ],
    },
  },
  {
    slug: 'contact',
    title: 'Contact',
    seo_title: 'Contact Us | Zaynco Solutions',
    seo_desc:
      "Get in touch with Zaynco. We'd love to learn about your project and see how we can help.",
    is_published: true,
    content_json: {
      hero: {
        label: 'Get in Touch',
        title_lines: ["Let's Design, Build,", 'and Grow Together'],
        subtitle:
          "Have a bold product idea, a brand that needs rebuilding, or a growth problem no one's solved yet? Tell us where you're stuck below, and the right specialists — strategists, engineers, or growth leads, depending on what you actually need — will review it and get back to you.",
        accent: '#2776ea',
      },
      offices: [
        {
          name: 'Dhaka, BD (HQ)',
          address: '4th Floor, 41/16 AB, Zohuri Mohollah, Mohammadpur, Dhaka-1207, Bangladesh',
          hours: 'GMT+6 (9:00 AM - 6:00 PM)',
          email: 'hello@zaynco.com',
          timezone_offset: 6,
        },
        {
          name: 'Vilnius, LT (EU Hub)',
          address: 'Zaynco LLC, Vilnius, Girulių g. 5, LT-12124',
          hours: 'GMT+3 (9:00 AM - 6:00 PM)',
          email: 'hello@zaynco.com',
          timezone_offset: 3,
        },
      ],
      direct: { phone: '+880 1701-754390', email: 'hello@zaynco.com' },
    },
  },
  {
    slug: 'works',
    title: 'Our Works',
    seo_title: 'Portfolio | Zaynco Solutions',
    seo_desc:
      'Browse our portfolio of websites, apps, and digital systems built for businesses across industries.',
    is_published: true,
    content_json: {
      hero: {
        label: 'Case Studies',
        title_lines: ['Digital Solutions Crafted to', 'Perform and Scale'],
        subtitle:
          'We build tools that solve genuine business problems. Explore our technical portfolios spanning enterprise web systems, native mobile platforms, and IoT hardware installations.',
        accent: '#00E8FF',
      },
      filters: ['All', 'Web', 'Mobile', 'IoT', 'UI/UX'],
      case_studies: [
        {
          id: 'claris',
          category: 'Web',
          title: 'Claris Financial Analytics Platform',
          client: 'Claris Inc, USA',
          accent: '#8B5CF6',
          image:
            'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format',
          tagline:
            'High-performance trading dashboard rendering millions of data points per second with latency under 100ms.',
          metrics: ['100ms telemetry speed', '99.99% uptime', '+24% user session time'],
          challenge:
            '<p>Claris needed to display real-time transaction logs, predictive analytics charts, and global telemetry data to brokers. The legacy stack choked under heavy data feeds.</p>',
          solution:
            '<p>We engineered a clean React dashboard utilizing WebGL-accelerated chart pipelines and WebSockets streams, backed by a cluster of Node.js telemetry nodes.</p>',
          outcomes: [
            'Optimized canvas rendering to process 10,000 updates/sec at a steady 60fps.',
            'Replaced standard REST polling with unified WebSockets streams.',
            'Achieved a 70% decrease in network data payload size.',
          ],
          techUsed: ['React', 'Node.js', 'WebSockets', 'Recharts', 'AWS Fargate', 'Redis'],
        },
        {
          id: 'smartagro',
          category: 'IoT',
          title: 'SmartAgro Automation System',
          client: 'Agriculture Ministry, LT',
          accent: '#F97316',
          image:
            'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format',
          tagline:
            'Automated sensor mesh and monitoring platform built for large-scale agricultural greenhouses.',
          metrics: ['-35% labor costs', '+18% crop yields', '0% telemetry loss'],
          challenge:
            '<p>Monitoring agricultural parameters across remote greenhouses without cellular coverage, while ensuring fail-safe irrigation triggers.</p>',
          solution:
            '<p>Deployed an ESP32-based mesh sensor network transmitting data via local LoRa gateways and MQTT protocols, managed by a centralized React monitoring system.</p>',
          outcomes: [
            'Built custom offline-first firmware with local logging.',
            'Automated drip-irrigation controls, reducing manual errors.',
            'Delivered real-time telemetry dashboards.',
          ],
          techUsed: ['ESP32 Firmware', 'MQTT Broker', 'React', 'Grafana', 'InfluxDB'],
        },
        {
          id: 'turi',
          category: 'Mobile',
          title: 'Turi Travel Companion App',
          client: 'Turi Travel, Vilnius',
          accent: '#00E8FF',
          image:
            'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=500&fit=crop&auto=format',
          tagline:
            'Offline-first mobile application tracking tourist itineraries and routing without internet connectivity.',
          metrics: ['4.8★ app rating', '2M+ itineraries', '-60% crash reports'],
          challenge:
            '<p>Providing tourist routing, point-of-interest suggestions, and custom maps in rural regions where internet connectivity is unavailable.</p>',
          solution:
            '<p>Developed a cross-platform React Native app caching geographic tiles locally using a light SQLite synchronization protocol.</p>',
          outcomes: [
            'Configured automatic tile compression, keeping local map storage under 80MB.',
            'Implemented asynchronous state syncing.',
            'Achieved a 99.9% crash-free session rate.',
          ],
          techUsed: ['React Native', 'Expo', 'SQLite', 'Leaflet Maps', 'Firebase Sync'],
        },
      ],
    },
  },
  {
    slug: 'articles',
    title: 'Articles',
    seo_title: 'Blog & Articles | Zaynco Solutions',
    seo_desc:
      'Insights, guides, and expert perspectives on web design, development, and digital strategy from the Zaynco team.',
    is_published: true,
    content_json: {
      hero: {
        label: 'Blog & Insights',
        title_lines: ['Perspectives on Technology,', 'Design, and Growth'],
        subtitle:
          'Our team regularly documents engineering breakthroughs, UI research, and product strategy. No fluff, just practical findings from active production codebases.',
        accent: '#F43F5E',
      },
      filters: ['All', 'Technology', 'Design', 'Strategy'],
      articles: [
        {
          id: 'laravel-vs-node',
          category: 'Technology',
          accent: '#2776ea',
          title: 'Laravel vs Node.js: Selecting the Right Backend for Scale in 2026',
          excerpt:
            'An engineering-focused comparison assessing architectural constraints, ORM productivity, and WebSocket transaction performance in digital systems.',
          date: 'June 15, 2026',
          readTime: '8 min read',
          authorName: 'Tanvir Ahmed',
          authorRole: 'Head of Technology',
          authorImg:
            'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces&auto=format',
          image:
            'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format',
          content: [
            "Choosing a backend stack is never about finding the 'best' technology. It is about matching your operational requirements, delivery milestones, and developer resources to the core technical design of a framework.",
            'Laravel remains the industry standard for structured, reliable development. Its built-in Eloquent ORM, migration system, and robust queue drivers allow teams to ship complex features with absolute certainty.',
            "Node.js excels in event-driven, high-concurrency environments. If your application relies on real-time messaging or thousands of WebSocket connections, Node's non-blocking I/O loop is unmatched in efficiency.",
            'At Zaynco, we often combine the two: a secure Laravel core coupled with a Node.js microservice cluster managing real-time notifications and telemetry data.',
          ],
        },
        {
          id: 'core-web-vitals-seo',
          category: 'Strategy',
          accent: '#10B981',
          title: 'Why Core Web Vitals are the Single Most Critical SEO Factor',
          excerpt:
            'How Largest Contentful Paint (LCP) and Interaction to Next Paint (INP) scores translate directly into user conversions and Google keyword rankings.',
          date: 'May 28, 2026',
          readTime: '6 min read',
          authorName: 'Zayn Rahman',
          authorRole: 'Co-Founder & CEO',
          authorImg:
            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces&auto=format',
          image:
            'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop&auto=format',
          content: [
            "In 2026, user experience and search ranking are inextricably linked through Google's Core Web Vitals framework.",
            'Metrics like LCP measure how fast the primary layout renders, while INP gauges overall user responsiveness during input cycles.',
            'Our research shows a direct correlation: for every 100ms decrease in page load speed, our e-commerce clients saw a 4.5% lift in checkout conversion rates.',
          ],
        },
      ],
    },
  },
  {
    slug: 'career',
    title: 'Career',
    seo_title: 'Careers | Zaynco Solutions',
    seo_desc:
      "Join the Zaynco team. We're always looking for talented designers, developers, and strategists who love what they do.",
    is_published: true,
    content_json: {
      hero: {
        label: 'Careers',
        title_lines: ['Help Us Build the', 'Future of Software'],
        subtitle:
          'Zaynco is a remote-first, cross-border team of creators. We value transparency, persistence, and continuous learning. Explore our open positions in engineering, design, and marketing.',
        accent: '#A855F7',
      },
      perks: [
        {
          icon: 'Compass',
          title: 'Cross-Border Culture',
          desc: 'Collaborate directly across our Dhaka and Vilnius hubs, sharing engineering methods and design insights.',
        },
        {
          icon: 'Rocket',
          title: 'Modern Tech Stacks',
          desc: 'No legacy code nightmares. We write clean React, Laravel, Node.js, and IoT firmware using modern patterns.',
        },
        {
          icon: 'GraduationCap',
          title: 'Annual Learning Budget',
          desc: 'We cover books, design/dev courses, and conference tickets to support your professional growth.',
        },
        {
          icon: 'Heart',
          title: 'Wellness & Retreats',
          desc: 'Enjoy comprehensive medical coverage, healthy office meals, and our annual team building retreats.',
        },
      ],
      roles: [
        {
          id: 'fs-engineer',
          title: 'Senior Full-Stack Engineer',
          department: 'Engineering',
          location: 'Dhaka Hub (Banani, Hybrid)',
          salary: 'BDT 150k - 250k / month',
          summary:
            '<p>Lead product development cycles across React front ends and Laravel back ends. You will architect database schemas, design modular code libraries, and maintain server deployments.</p>',
          responsibilities: [
            'Develop performant React interfaces using CSS-in-JS and tailwind-merge utilities.',
            "Build secure, modular REST and GraphQL APIs using Laravel's core structures.",
            'Optimize SQL database structures, utilizing indexing and caching with Redis.',
            'Mentor junior team members and conduct strict peer code reviews.',
          ],
          requirements: [
            '4+ years of professional full-stack development experience.',
            'Extensive knowledge of React and Laravel (Eloquent, Queues, Testing).',
            'Familiarity with cloud infrastructures (AWS, Docker, CI/CD pipelines).',
            'Strong English communication skills for cross-border collaboration.',
          ],
        },
        {
          id: 'uiux-designer',
          title: 'UI/UX Designer',
          department: 'Design',
          location: 'Vilnius Hub / Remote',
          salary: 'EUR 3,000 - 4,500 / month',
          summary:
            '<p>Own design directions for our client platforms and SaaS products. You will turn wireframe flows into premium, high-interaction designs utilizing standardized tokens.</p>',
          responsibilities: [
            'Design user flows, wireframes, and high-fidelity mockups in Figma.',
            'Create and maintain component libraries and design tokens in Figma.',
            'Conduct user research interviews and usability tests.',
            'Collaborate directly with developers to ensure pixel-perfect layout execution.',
          ],
          requirements: [
            '3+ years of experience in product design (UI/UX).',
            'Stunning portfolio showing digital products with clean layouts.',
            'Familiarity with visual design principles and accessibility compliance (WCAG 2.1).',
            'Ability to prototype interactions in Figma, Principle, or ProtoPie.',
          ],
        },
        {
          id: 'marketing-lead',
          title: 'Growth Marketing Lead',
          department: 'Marketing',
          location: 'Vilnius Hub / Remote',
          salary: 'EUR 2,500 - 4,000 / month',
          summary:
            '<p>Drive conversion growth, SEM keyword ranking campaigns, and technical SEO operations for our corporate agency and e-commerce clients.</p>',
          responsibilities: [
            'Manage Google Ads and Meta Ads campaigns, optimizing daily ROAS metrics.',
            'Perform technical SEO audits, configuring indexing structures.',
            'Structure automated email marketing sequences.',
            'Provide transparent weekly analytics dashboard reports using GA4.',
          ],
          requirements: [
            '3+ years of performance marketing and SEO experience.',
            'Hands-on mastery of Semrush, Google Ads Manager, GA4, and email automation tools.',
            'Analytical mindset focused on Conversion Rate Optimization (CRO).',
            'Creative copywriter capable of shaping brand voices that capture attention.',
          ],
        },
      ],
    },
  },
  {
    slug: 'profile',
    title: 'Company Profile',
    seo_title: 'Company Profile & Credentials | Zaynco Solutions',
    seo_desc:
      'Access our interactive Company Profile detailing our engineering methods, Vilnius & Dhaka hubs, tech credentials, and client portfolios.',
    is_published: true,
    content_json: {
      hero: {
        label: 'Company Profile',
        title_lines: ['Discover Our Journey, Vision &', 'Technical Credentials'],
        subtitle:
          'Explore our digital engineering capabilities, core operations infrastructure, client success portfolios, and ESG framework compliance via the interactive profile below.',
        accent: '#00E8FF',
      },
      embed: {
        url: 'https://www.canva.com/design/DAHOpBHSfm0/-qe4NIY_-lI9k4hdpu2ErA/view?embed',
        credit_label: 'Zaynco Company Profile',
        canva_url: 'https://www.canva.com/design/DAHOpBHSfm0/-qe4NIY_-lI9k4hdpu2ErA/view',
      },
      portfolio: {
        label: 'Client Success',
        h2: 'Our Project Works',
        intro:
          'A selection of software platforms, corporate web portals, and custom system solutions designed and executed by our distributed team.',
        items: [
          {
            name: 'Strategic Finance & Investment Ltd.',
            img: 'https://zaynco.com/wp-content/uploads/2022/05/1.png',
          },
          {
            name: 'NM Group Bangladesh',
            img: 'https://zaynco.com/wp-content/uploads/2022/05/6.png',
          },
          {
            name: 'Sitak Electronics Ltd.',
            img: 'https://zaynco.com/wp-content/uploads/2022/05/3.png',
          },
        ],
      },
      clients: {
        label: 'Collaborations',
        h2: 'Our Valued Clients',
        intro:
          'We engineer solutions for forward-thinking enterprises, NGOs, retail networks, and financial institutions globally.',
        items: [
          {
            name: 'Claris Inc',
            logo: 'https://zaynco.com/wp-content/uploads/2023/01/Claris-Inc.png',
          },
          {
            name: 'Strategic Finance Limited SFIL',
            logo: 'https://zaynco.com/wp-content/uploads/2023/01/Strategic-Finance-Limited-SFIL.png',
          },
          {
            name: 'Glenrich International School',
            logo: 'https://zaynco.com/wp-content/uploads/2023/01/Glenrich-International-School.png',
          },
        ],
      },
      partners: {
        label: 'Strategic Ecosystem',
        h2: 'Our Partners',
        intro:
          'We collaborate with global technology providers, cloud platforms, and innovation alliances to deliver end-to-end excellence.',
        items: [
          { name: 'Markedium', logo: '/uploads/markedium-476eb3.webp' },
          { name: 'Host Tonic', logo: '/uploads/host-tonic-41e708.webp' },
          { name: 'PSQR', logo: '/uploads/psqr-48cdcf.webp' },
          { name: 'Blackboard Strategies', logo: '/uploads/blackboard-strategies-c02d21.webp' },
          { name: 'Crossword M&C', logo: '/uploads/crossword-m-c-a39fb9.webp' },
          { name: 'Mustache', logo: '/uploads/mustache-ff36ac.webp' },
          { name: 'InfoTotan', logo: '/uploads/info-titan-90a8c2.webp' },
          { name: '4C Communications', logo: '/uploads/4c-com-6e79b7.webp' },
          { name: 'Macomm', logo: '/uploads/macomm-257da7.webp' },
          { name: 'ZM Studio', logo: '/uploads/zm-studio-928c16.webp' },
        ],
      },
      cta: {
        label: 'Partner with Us',
        h2_lines: ['Ready to Engineer Your', 'Next Digital Breakthrough?'],
        desc: 'Whether you want to modernize a legacy enterprise system, roll out an IoT smart automation network, or scale a product global web application — our team is ready to execute.',
        buttons: [
          { label: 'Plan Your Project Brief', url: '/brief' },
          { label: 'hello@zaynco.com', url: 'mailto:hello@zaynco.com' },
        ],
      },
    },
  },
  {
    slug: 'brief',
    title: 'Start a Project',
    seo_title: 'Start a Project | Zaynco Solutions',
    seo_desc:
      "Tell us about your project. Fill in our brief form and we'll get back to you with a tailored proposal.",
    is_published: true,
    content_json: {
      hero: {
        label: 'Start a Project',
        title_lines: ['Tell Us About', 'Your Project'],
        subtitle: "Fill in the brief below and we'll prepare a tailored proposal just for you.",
      },
    },
  },
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    seo_title: 'Privacy Policy | Zaynco Solutions',
    seo_desc:
      "Read Zaynco's privacy policy to understand how we collect, use, and protect your personal information.",
    is_published: true,
    content_json: {
      hero: {
        label: 'Compliance',
        title_lines: ['Privacy & Data', 'Frameworks'],
        subtitle:
          'How we manage, protect, and respect your operational data, system metrics, and company briefs.',
      },
      last_updated: '2026-01-01',
      sections: [
        {
          index: 1,
          title: 'Operational Scope',
          body: '<p>Zaynco Solutions operates as a global distributed software engineering agency. We are committed to maintaining the confidentiality, integrity, and security of all client data, project briefs, and codebase integrations.</p>',
        },
        {
          index: 2,
          title: 'Information Collection',
          body: '<p>We collect information directly provided during consultations, onboarding briefs, or request submissions:</p><ul><li><strong>Identity &amp; Coordinates:</strong> Name, professional email, company name, and contact details.</li><li><strong>Project Brief Parameters:</strong> Target budget range, system timelines, and dependency frameworks.</li><li><strong>Analytics Data:</strong> Anonymized browsing metadata tracked via privacy-focused analytics systems.</li></ul>',
        },
        {
          index: 3,
          title: 'Use of System Data',
          body: '<p>All gathered briefs and telemetry are used strictly to scope, deploy, and support client systems and to improve website user experience and response speeds.</p>',
        },
        {
          index: 4,
          title: 'Third-Party Integrations',
          body: '<p>We do not sell, rent, or trade client information. Operational data may be securely processed through industry-standard infrastructure components (AWS, Google Cloud, Vercel, GitHub) solely to compile, version, and test custom systems.</p>',
        },
        {
          index: 5,
          title: 'Security Protocols',
          body: '<p>We deploy robust physical, managerial, and technological barriers to protect database repositories:</p><ul><li>Strict SSH, OAuth2, and multi-factor authentication requirements.</li><li>End-to-end TLS encryption on all data-transit layers.</li><li>Frequent vulnerability assessments and static code analysis sweeps.</li></ul>',
        },
        {
          index: 6,
          title: 'Contact and Compliance',
          body: '<p>For questions regarding data processing, GDPR compliance, or data deletion requests, contact our distributed operations team at <strong>hello@zaynco.com</strong>.</p>',
        },
      ],
    },
  },
  {
    slug: 'terms',
    title: 'Terms of Service',
    seo_title: 'Terms of Service | Zaynco Solutions',
    seo_desc: "Read Zaynco's terms of service governing the use of our website and services.",
    is_published: true,
    content_json: {
      hero: {
        label: 'Compliance',
        title_lines: ['Terms of', 'Engagement'],
        subtitle:
          'The operational frameworks, IP terms, and legal agreements governing our engineering contracts.',
      },
      last_updated: '2026-01-01',
      sections: [
        {
          index: 1,
          title: 'General Provisions',
          body: '<p>These Terms of Service govern the engagement framework between Zaynco Solutions and the contracting business entity. By accepting a custom statement of work (SOW) or submitting a brief, you agree to comply with these terms.</p>',
        },
        {
          index: 2,
          title: 'Scope of Services',
          body: '<p>We execute custom software architecture design, full-stack development, API integrations, and digital growth services. All technical milestones and deliverables will be defined under a separate Statement of Work.</p>',
        },
        {
          index: 3,
          title: 'Intellectual Property (IP) Allocation',
          body: '<ul><li><strong>Client IP:</strong> The client retains all rights in any design briefs, proprietary data, or assets provided for project execution.</li><li><strong>Deliverables Allocation:</strong> Upon full clearance of all outstanding invoices, we transfer all rights in the custom codebases and deliverables.</li><li><strong>Zaynco Frameworks:</strong> We retain ownership of any pre-existing software templates or proprietary tooling utilized to expedite delivery.</li></ul>',
        },
        {
          index: 4,
          title: 'Billing & Financial Engagements',
          body: '<p>Client billing cycles operate on milestone completions, retainer models, or fixed-scope cycles as detailed in the SOW. Unless specified otherwise, payment terms are net-15 days from invoice presentation.</p>',
        },
        {
          index: 5,
          title: 'Liability & SLA Boundaries',
          body: '<p>We do not warrant that software operations will be entirely error-free, but we guarantee support resolution times under active SLA contracts. Our total aggregate liability is capped at the total amount paid under the active project contract.</p>',
        },
        {
          index: 6,
          title: 'Governing Jurisdiction',
          body: '<p>Any legal actions or dispute resolutions arising from our services shall be governed in accordance with international commercial laws, with primary litigation handled in the Vilnius, Lithuania commercial courts, or another mutually agreed-upon jurisdiction.</p>',
        },
      ],
    },
  },
];

export async function seedAllPages() {
  const isForce = process.argv.includes('--force');
  console.log(`🌱 Seeding all frontend pages... ${isForce ? '(FORCE RESET MODE)' : '(SAFE PRESERVE & MERGE MODE)'}\n`);

  for (const p of ALL_PAGES) {
    try {
      // Check if page with this slug already exists
      const existing = await db
        .select({ id: pages.id, content_json: pages.content_json })
        .from(pages)
        .where(eq(pages.slug, p.slug))
        .limit(1);

      if (existing.length > 0) {
        if (isForce) {
          // Force reset existing page back to seed defaults
          await db
            .update(pages)
            .set({
              title: p.title,
              seo_title: p.seo_title,
              seo_desc: p.seo_desc,
              is_published: p.is_published,
              content_json: p.content_json,
            })
            .where(eq(pages.slug, p.slug));
          console.log(`  🔄 Force-Reset: /${p.slug}`);
        } else {
          // Safe Mode: Preserve user's CMS edits in database while merging any missing new schema keys
          const existingRow = existing[0];
          let userContentJson = existingRow.content_json;
          if (typeof userContentJson === 'string') {
            try {
              userContentJson = JSON.parse(userContentJson);
            } catch {}
          }

          if (userContentJson && typeof userContentJson === 'object') {
            // Fill in any missing new top-level section keys (e.g. 'countries') without overwriting user edits
            const mergedContent = { ...p.content_json, ...userContentJson };
            await db
              .update(pages)
              .set({
                content_json: mergedContent,
              })
              .where(eq(pages.slug, p.slug));
            console.log(`  ✓ Preserved DB Edits & Merged: /${p.slug}`);
          } else {
            await db
              .update(pages)
              .set({ content_json: p.content_json })
              .where(eq(pages.slug, p.slug));
            console.log(`  ✓ Initialized: /${p.slug}`);
          }
        }
      } else {
        // Insert new page
        await db.insert(pages).values({
          id: crypto.randomUUID(),
          slug: p.slug,
          title: p.title,
          seo_title: p.seo_title,
          seo_desc: p.seo_desc,
          is_published: p.is_published,
          content_json: p.content_json,
        });
        console.log(`  ✓ Created:  /${p.slug}`);
      }
    } catch (err) {
      console.error(`  ✗ Error on /${p.slug}:`, err);
    }
  }

  console.log(`\n✅ Done! ${ALL_PAGES.length} pages seeded.\n`);
}

// Run directly: `npm run seed:pages` (or `tsx server/seed-pages.ts`).
// When imported (e.g. by seed.ts), skip the auto-run + process.exit.
const isDirectRun = process.argv[1]?.replace(/\\/g, '/').endsWith('seed-pages.ts');
if (isDirectRun) {
  seedAllPages()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Page seeding failed:', err);
      process.exit(1);
    });
}
