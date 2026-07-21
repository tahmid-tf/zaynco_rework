import { db } from '../db';
import { cmsCategories, services, articles, works, techStack } from '../../src/db/schema';
import * as crypto from 'crypto';

async function main() {
  console.log('🌱 Seeding CMS categories based on active workspace records...');
  try {
    // Clear existing
    await db.delete(cmsCategories);

    const categoriesList: { section: string; name: string; slug: string }[] = [];

    // 1. Services
    const sRows = await db.select().from(services);
    const sCats = Array.from(new Set(sRows.map((r) => r.category))).filter(Boolean);
    if (sCats.length === 0) sCats.push('Development', 'Design', 'Marketing', 'Consulting');
    sCats.forEach((name) => {
      categoriesList.push({
        section: 'services',
        name,
        slug: name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      });
    });

    // 2. Articles
    const aRows = await db.select().from(articles);
    const aCats = Array.from(new Set(aRows.map((r) => r.category))).filter(Boolean);
    if (aCats.length === 0) aCats.push('Technology', 'Design', 'Strategy');
    aCats.forEach((name) => {
      categoriesList.push({
        section: 'articles',
        name,
        slug: name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      });
    });

    // 3. Works
    const wRows = await db.select().from(works);
    const wCats = Array.from(new Set(wRows.map((r) => r.category))).filter(Boolean);
    if (wCats.length === 0) wCats.push('Web', 'IoT', 'Mobile');
    wCats.forEach((name) => {
      categoriesList.push({
        section: 'works',
        name,
        slug: name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      });
    });

    // 4. Tech Stacks
    const tRows = await db.select().from(techStack);
    const tCats = new Set<string>();
    tRows.forEach((r) => {
      if (r.categories) {
        r.categories.split(',').forEach((c) => {
          const trimmed = c.trim();
          if (trimmed) tCats.add(trimmed);
        });
      }
    });
    if (tCats.size === 0) {
      ['frontend', 'backend', 'database', 'mobile', 'analytics', 'ai'].forEach((c) => tCats.add(c));
    }
    Array.from(tCats).forEach((slug) => {
      const name = slug.charAt(0).toUpperCase() + slug.slice(1);
      categoriesList.push({
        section: 'tech_stacks',
        name,
        slug,
      });
    });

    // Insert all
    for (const cat of categoriesList) {
      await db.insert(cmsCategories).values({
        id: crypto.randomUUID(),
        section: cat.section,
        name: cat.name,
        slug: cat.slug,
      });
    }

    console.log(`✓ Successfully seeded ${categoriesList.length} categories.`);
  } catch (err) {
    console.error('Failed to seed categories:', err);
  }
  process.exit(0);
}
main();
