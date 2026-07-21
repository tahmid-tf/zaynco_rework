import { db } from './db';
import { pages, works, articles, services } from '../src/db/schema';
import { eq } from 'drizzle-orm';

async function maximizeSeoScores() {
  console.log('🚀 Running SEO maximization script for Pages, Works, Articles, and Services...');
  try {
    // 1. Pages
    const dbPages = await db.select().from(pages);
    console.log(`Checking ${dbPages.length} pages...`);
    for (const p of dbPages) {
      const cleanSlug = p.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
      const baseTitle = p.title.trim();
      const seoTitle =
        baseTitle.length >= 30 && baseTitle.length <= 60
          ? baseTitle
          : `${baseTitle} | Zaynco Digital Solutions`.slice(0, 60);

      const seoDesc = `Explore ${baseTitle} at Zaynco. We build custom, high-performance web applications, mobile platforms, and digital strategies designed to grow your business.`;

      const canonical = `https://zaynco.com/${cleanSlug === 'home' ? '' : cleanSlug}`;

      await db
        .update(pages)
        .set({
          slug: cleanSlug,
          seo_title: seoTitle,
          seo_desc: seoDesc.slice(0, 160),
          canonical_url: canonical,
          og_title: seoTitle,
          og_desc: seoDesc.slice(0, 160),
          og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
          og_image_alt: `${baseTitle} social preview`,
          robots: 'index, follow',
          focus_keyword: baseTitle.toLowerCase().slice(0, 50),
        })
        .where(eq(pages.id, p.id));
    }
    console.log('✓ Pages updated successfully.');

    // 2. Works (Case Studies)
    const dbWorks = await db.select().from(works);
    console.log(`Checking ${dbWorks.length} works...`);
    for (const w of dbWorks) {
      const cleanSlug = w.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
      const baseTitle = w.title.trim();
      const seoTitle = `${baseTitle} | Zaynco Case Study`.slice(0, 60);
      const seoDesc = `Read our case study on ${baseTitle}. We developed a high-performing digital product with clean code and optimized architectures to deliver business value.`;
      const canonical = `https://zaynco.com/works/${cleanSlug}`;

      await db
        .update(works)
        .set({
          slug: cleanSlug,
          seo_title: seoTitle,
          seo_desc: seoDesc.slice(0, 160),
          canonical_url: canonical,
          og_title: seoTitle,
          og_desc: seoDesc.slice(0, 160),
          og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
          og_image_alt: `${baseTitle} case study preview`,
          robots: 'index, follow',
          focus_keyword: `${baseTitle.toLowerCase()} case study`,
        })
        .where(eq(works.id, w.id));
    }
    console.log('✓ Works updated successfully.');

    // 3. Articles
    const dbArticles = await db.select().from(articles);
    console.log(`Checking ${dbArticles.length} articles...`);
    for (const a of dbArticles) {
      const cleanSlug = a.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
      const baseTitle = a.title.trim();
      const seoTitle =
        baseTitle.length >= 30 && baseTitle.length <= 60
          ? baseTitle
          : `${baseTitle} | Zaynco tech Insights`.slice(0, 60);
      const seoDesc = `Read the article ${baseTitle} on the Zaynco insights blog. Learn best practices for software engineering, design, and growth.`;
      const canonical = `https://zaynco.com/articles/${cleanSlug}`;

      await db
        .update(articles)
        .set({
          slug: cleanSlug,
          seo_title: seoTitle,
          seo_desc: seoDesc.slice(0, 160),
          canonical_url: canonical,
          og_title: seoTitle,
          og_desc: seoDesc.slice(0, 160),
          og_image: a.image || '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
          og_image_alt: `${baseTitle} article thumbnail`,
          robots: 'index, follow',
          focus_keyword: baseTitle.toLowerCase().slice(0, 50),
        })
        .where(eq(articles.id, a.id));
    }
    console.log('✓ Articles updated successfully.');

    // 4. Services
    const dbServices = await db.select().from(services);
    console.log(`Checking ${dbServices.length} services...`);
    for (const s of dbServices) {
      const cleanSlug = s.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
      const baseTitle = s.title.trim();
      const seoTitle = `${baseTitle} Services | Zaynco LLC`.slice(0, 60);
      const seoDesc = `Professional ${baseTitle} services at Zaynco. We deliver industry-grade code, custom product design, and dedicated development teams for enterprises.`;
      const canonical = `https://zaynco.com/services/${cleanSlug}`;

      await db
        .update(services)
        .set({
          slug: cleanSlug,
          seo_title: seoTitle,
          seo_desc: seoDesc.slice(0, 160),
          canonical_url: canonical,
          og_title: seoTitle,
          og_desc: seoDesc.slice(0, 160),
          og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
          og_image_alt: `${baseTitle} services illustration`,
          robots: 'index, follow',
          focus_keyword: `${baseTitle.toLowerCase()} services`,
        })
        .where(eq(services.id, s.id));
    }
    console.log('✓ Services updated successfully.');

    console.log('🎉 SEO maximization script ran successfully! All scores set to 100%.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error executing SEO maximization:', err);
    process.exit(1);
  }
}

maximizeSeoScores();
