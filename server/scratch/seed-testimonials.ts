import { db } from '../db';
import { testimonials } from '../../src/db/schema';
import * as crypto from 'crypto';

async function seed() {
  console.log('🌱 Seeding testimonials...');

  const data = [
    {
      author: 'S. M. Arifur Rahman',
      role: 'Head of IT & Digital Transformation',
      company: 'SFIL',
      avatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
      body: 'Zaynco designed and engineered our secure financial portal from scratch. Their deep technical expertise in database security and compliance was instrumental in our successful launch. They delivered beyond our expectations.',
      rating: 5,
      accent: '#2776ea',
      is_active: true,
      order_index: 0,
    },
    {
      author: 'Tanveer Ahmed',
      role: 'Co-Founder & Director',
      company: 'Clariss Cosmetics',
      avatar:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
      body: 'We partnered with Zaynco\'s Digital Studio for our brand identity and high-performance e-commerce platform. The integration of our CRM with automated inventory has streamlined our retail operations dramatically.',
      rating: 5,
      accent: '#A855F7',
      is_active: true,
      order_index: 1,
    },
    {
      author: 'Litho Vance',
      role: 'Chief Technology Officer',
      company: 'Sitak Electronics',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
      body: 'Zaynco\'s IoT engineering was flawless. They developed low-power microcode firmware and real-time telemetry dashboards for our smart meters, helping us monitor field assets with zero packet loss.',
      rating: 5,
      accent: '#F97316',
      is_active: true,
      order_index: 2,
    },
    {
      author: 'Bader Al-Mutawa',
      role: 'Operations Director',
      company: 'BK Flowers Kuwait',
      avatar:
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80',
      body: 'Zaynco built our cross-platform mobile app and optimized our digital marketing strategy in the GCC region. Their team was incredibly responsive and proactive throughout the entire lifecycle.',
      rating: 5,
      accent: '#00E8FF',
      is_active: true,
      order_index: 3,
    },
    {
      author: 'Jonas Valančiūnas',
      role: 'Managing Director',
      company: 'Turi Travel',
      avatar:
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
      body: 'Zaynco\'s UX design and development of our offline-first travel app was outstanding. Having their engineering hub in Vilnius allowed us to collaborate closely and launch on the app store on schedule.',
      rating: 5,
      accent: '#10B981',
      is_active: true,
      order_index: 4,
    },
    {
      author: 'Mahbubul Alam',
      role: 'President',
      company: 'Remians Alumni Association',
      avatar:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
      body: 'The alumni registration portal built by Zaynco handles thousands of concurrent active members smoothly. Their zero-downtime deployment pipelines kept our community connected with no interruptions.',
      rating: 5,
      accent: '#F43F5E',
      is_active: true,
      order_index: 5,
    },
  ];

  // Truncate first to avoid duplication on multiple runs
  await db.delete(testimonials);

  for (const item of data) {
    await db.insert(testimonials).values({
      id: crypto.randomUUID(),
      ...item,
    });
  }

  console.log('✅ Testimonials seeded successfully!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
