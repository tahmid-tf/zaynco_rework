import { db } from './db';
import { pages, services, articles, works } from '../src/db/schema';
import { sql } from 'drizzle-orm';

async function updateSeoDefaults() {
  console.log('🔄 Updating database records with new default Open Graph image...');

  const targetOgImage = '/uploads/zaynco-llc-social-share-image-ab4b7a.webp';

  try {
    // 1. Update pages
    const resPages = await db.update(pages).set({ og_image: targetOgImage });
    console.log(`  ✓ Updated pages table.`);

    // 2. Update services
    const resServices = await db.update(services).set({ og_image: targetOgImage });
    console.log(`  ✓ Updated services table.`);

    // 3. Update articles
    const resArticles = await db.update(articles).set({ og_image: targetOgImage });
    console.log(`  ✓ Updated articles table.`);

    // 4. Update works
    const resWorks = await db.update(works).set({ og_image: targetOgImage });
    console.log(`  ✓ Updated works table.`);

    console.log('✅ Successfully updated all database tables SEO Open Graph Image.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to update default OG Image:', err);
    process.exit(1);
  }
}

updateSeoDefaults();
