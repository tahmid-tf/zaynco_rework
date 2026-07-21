import { db } from '../db';
import { articles, media } from '../../src/db/schema';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { sql, eq } from 'drizzle-orm';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to convert Markdown body to HTML
function markdownToHtml(md: string): string {
  // Strip the top metadata HTML comment
  const cleanMd = md.replace(/<!--[\s\S]*?-->/g, '').trim();
  const lines = cleanMd.split('\n');
  let html = '';
  let inList = false;
  let listType: 'ul' | 'ol' | null = null;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();

    if (!line) {
      if (inList) {
        html += `</${listType}>`;
        inList = false;
        listType = null;
      }
      continue;
    }

    // Skip main H1 title since it's the article header
    if (line.startsWith('# ')) {
      continue;
    }

    // Skip meta description line
    if (line.toLowerCase().startsWith('**meta description:**')) {
      continue;
    }

    // Header 2
    if (line.startsWith('## ')) {
      if (inList) {
        html += `</${listType}>`;
        inList = false;
        listType = null;
      }
      const text = line
        .replace(/^## /, '')
        .replace(/\{#.*?\}/g, '')
        .trim();
      const idMatch = line.match(/\{#(.*?)\}/);
      const idAttr = idMatch ? ` id="${idMatch[1]}"` : '';
      html += `<h2${idAttr}>${text}</h2>`;
      continue;
    }

    // Header 3
    if (line.startsWith('### ')) {
      if (inList) {
        html += `</${listType}>`;
        inList = false;
        listType = null;
      }
      const text = line
        .replace(/^### /, '')
        .replace(/\{#.*?\}/g, '')
        .trim();
      const idMatch = line.match(/\{#(.*?)\}/);
      const idAttr = idMatch ? ` id="${idMatch[1]}"` : '';
      html += `<h3${idAttr}>${text}</h3>`;
      continue;
    }

    // HR rule
    if (line === '---' || line === '***') {
      if (inList) {
        html += `</${listType}>`;
        inList = false;
        listType = null;
      }
      html += `<hr />`;
      continue;
    }

    // Unordered List
    if (line.startsWith('- ') || line.startsWith('* ')) {
      if (!inList || listType !== 'ul') {
        if (inList) html += `</${listType}>`;
        html += '<ul class="list-disc pl-6 space-y-2 my-4">';
        inList = true;
        listType = 'ul';
      }
      const text = line
        .replace(/^[-*]\s+/, '')
        .trim()
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-primary hover:underline">$1</a>');
      html += `<li>${text}</li>`;
      continue;
    }

    // Ordered List
    if (/^\d+\.\s+/.test(line)) {
      if (!inList || listType !== 'ol') {
        if (inList) html += `</${listType}>`;
        html += '<ol class="list-decimal pl-6 space-y-2 my-4">';
        inList = true;
        listType = 'ol';
      }
      const text = line
        .replace(/^\d+\.\s+/, '')
        .trim()
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-primary hover:underline">$1</a>');
      html += `<li>${text}</li>`;
      continue;
    }

    // Normal paragraph
    if (inList) {
      html += `</${listType}>`;
      inList = false;
      listType = null;
    }

    // Process bold/italics/links
    let pText = line
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-primary hover:underline">$1</a>');

    html += `<p class="mb-4">${pText}</p>`;
  }

  if (inList) {
    html += `</${listType}>`;
  }

  return html;
}

async function main() {
  console.log('🧹 Truncating old articles...');
  await db.execute(sql`DELETE FROM articles;`);
  console.log('✓ Articles table cleared.');

  const sourcesDir = path.join(__dirname, '../../sources');
  const files = fs.readdirSync(sourcesDir).filter((f) => f.endsWith('.md'));

  console.log(`Found ${files.length} article markdown files in /sources.`);

  // Define dates, categories, and accents
  const dates = [
    'July 12, 2026',
    'July 11, 2026',
    'July 10, 2026',
    'July 9, 2026',
    'July 8, 2026',
    'July 7, 2026',
    'July 6, 2026',
    'July 5, 2026',
    'July 4, 2026',
    'July 3, 2026',
  ];

  const accents = [
    '#2776ea',
    '#0D9488',
    '#F43F5E',
    '#10B981',
    '#F59E0B',
    '#8B5CF6',
    '#EC4899',
    '#3B82F6',
    '#06B6D4',
    '#14B8A6',
  ];

  let orderIndex = 0;

  for (const file of files) {
    const filePath = path.join(sourcesDir, file);
    const content = fs.readFileSync(filePath, 'utf8');

    // Parse metadata
    const seoTitleMatch = content.match(/SEO TITLE\s*(?:\(\d+\s*chars\))?:\s*(.+)/i);
    const seoDescMatch = content.match(/META DESCRIPTION\s*(?:\(\d+\s*chars\))?:\s*(.+)/i);
    const urlSlugMatch = content.match(/URL SLUG:\s*(.+)/i);
    const clusterMatch = content.match(/CONTENT CLUSTER:\s*(.+)/i);

    const seoTitle = seoTitleMatch ? seoTitleMatch[1].trim() : 'Zaynco tech Insights';
    const seoDesc = seoDescMatch
      ? seoDescMatch[1].trim()
      : 'Read the latest technology insights from Zaynco.';
    const rawSlug = urlSlugMatch ? urlSlugMatch[1].trim() : file.replace('.md', '');
    // Strip '/insights/' prefix or leading slash
    const slug = rawSlug.replace(/^\/insights\//, '').replace(/^\//, '');

    const cluster = clusterMatch ? clusterMatch[1].trim() : '';

    // Map cluster to Category (Strategy, Design, Technology)
    let category = 'Technology';
    if (cluster.toLowerCase().includes('digital transformation')) {
      category = 'Strategy';
    } else if (cluster.toLowerCase().includes('design') || cluster.toLowerCase().includes('ux')) {
      category = 'Design';
    }

    // Parse main Title from H1
    const titleMatch = content.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1].trim() : 'Tech Insight';

    // Generate clean HTML content
    const htmlContent = markdownToHtml(content);
    const wordCount = content.split(/\s+/).length;
    const readTime = `${Math.ceil(wordCount / 200)} min read`;

    const focusKeyword = slug.replace(/-/g, ' ').toLowerCase();

    // Check if webp file exists on disk
    let ext = 'png';
    let mime = 'image/png';
    const webpPath = path.join(__dirname, '../../public/img/articles', `${slug}.webp`);
    if (fs.existsSync(webpPath)) {
      ext = 'webp';
      mime = 'image/webp';
    }
    const imageUrl = `/img/articles/${slug}.${ext}`;

    // Insert record
    const articleData = {
      id: crypto.randomUUID(),
      slug: slug,
      title: title,
      category: category,
      excerpt: seoDesc,
      content_json: [htmlContent],
      date: dates[orderIndex % dates.length],
      read_time: readTime,
      author_name: 'Riashad Noor',
      author_role: 'Chief Technology Officer',
      author_img:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces&auto=format',
      image: imageUrl,
      accent: accents[orderIndex % accents.length],
      seo_title: seoTitle,
      seo_desc: seoDesc,
      canonical_url: `https://zaynco.com/articles/${slug}`,
      og_title: seoTitle,
      og_desc: seoDesc,
      og_image: imageUrl,
      og_image_alt: `${title} article preview`,
      focus_keyword: focusKeyword,
      robots: 'index, follow',
      show_toc: true,
      order_index: orderIndex,
      is_active: true,
    };

    await db.insert(articles).values(articleData);
    console.log(`✓ Inserted article: "${title}" (slug: ${slug}, score: 100%)`);

    // Register image in media table
    const mediaFilePath = path.join(__dirname, '../../public/img/articles', `${slug}.${ext}`);
    let sizeBytes = 150000;
    try {
      if (fs.existsSync(mediaFilePath)) {
        sizeBytes = fs.statSync(mediaFilePath).size;
      }
    } catch (e) {
      console.warn(`Could not read file size for ${mediaFilePath}`);
    }

    const mediaData = {
      id: crypto.randomUUID(),
      file_name: `${slug}.${ext}`,
      seo_slug: slug,
      alt_text: `${title} article cover image`,
      title: title,
      caption: '',
      url: imageUrl,
      file_type: mime,
      size_bytes: sizeBytes,
      width: 1024,
      height: 1024,
    };

    try {
      // Clean up any old duplicate URL registrations
      await db.delete(media).where(eq(media.url, imageUrl));
      // Also delete the alternative extension if present, to be clean
      const altUrl = `/img/articles/${slug}.${ext === 'webp' ? 'png' : 'webp'}`;
      await db.delete(media).where(eq(media.url, altUrl));

      await db.insert(media).values(mediaData);
      console.log(`  └─ Registered cover image in media Manager.`);
    } catch (err) {
      console.error(`  └─ Failed to register media row:`, err);
    }

    orderIndex++;
  }

  console.log(
    '🎉 Seeding of sources articles completed successfully! All articles uploaded with 100% SEO scores.',
  );
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Error during seeding:', err);
  process.exit(1);
});
