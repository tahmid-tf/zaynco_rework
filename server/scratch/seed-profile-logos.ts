import { db, pool } from '../db';
import { media, pages } from '../../src/db/schema';
import { eq } from 'drizzle-orm';
import * as crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';

sharp.concurrency(2);

const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Scoped copy of toSeoSlug and uniqueSeoSlug helpers
function toSeoSlug(raw: string): string {
  const baseName = path.basename(raw, path.extname(raw));
  return baseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 120);
}

function uniqueSeoSlug(base: string): string {
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base}-${suffix}`;
}

const PORTFOLIO_ITEMS = [
  {
    name: 'Strategic Finance & Investment Ltd.',
    img: 'https://zaynco.com/wp-content/uploads/2022/05/1.png',
  },
  { name: 'NM Group Bangladesh', img: 'https://zaynco.com/wp-content/uploads/2022/05/6.png' },
  { name: 'Sitak Electronics Ltd.', img: 'https://zaynco.com/wp-content/uploads/2022/05/3.png' },
  { name: 'BK Flowers Kuwait', img: 'https://zaynco.com/wp-content/uploads/2022/05/2.png' },
  { name: 'Fabones | Sonic Group', img: 'https://zaynco.com/wp-content/uploads/2022/05/11.png' },
  { name: 'Mustache Digital', img: 'https://zaynco.com/wp-content/uploads/2022/05/4.png' },
  { name: 'LCSCF Bangladesh', img: 'https://zaynco.com/wp-content/uploads/2022/05/5.png' },
  { name: 'Light House Bangladesh', img: 'https://zaynco.com/wp-content/uploads/2022/05/7.png' },
  { name: 'Tung Tung Entertainment', img: 'https://zaynco.com/wp-content/uploads/2022/05/9.png' },
  { name: 'Remians | DRMC', img: 'https://zaynco.com/wp-content/uploads/2022/05/10.png' },
  { name: 'Mehboob Optics', img: 'https://zaynco.com/wp-content/uploads/2022/05/8.png' },
  {
    name: 'Wolora Ashfaque & Associates',
    img: 'https://zaynco.com/wp-content/uploads/2022/05/12.png',
  },
];

const CLIENTS = [
  {
    name: 'Strategic Finance Limited SFIL',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Strategic-Finance-Limited-SFIL.png',
  },
  {
    name: 'The Indie Room',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/The-Indie-Room.png',
  },
  { name: 'Claris Inc', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Claris-Inc.png' },
  {
    name: 'Sitak Industries Pvt. Ltd',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Sitak-Industries-Pvt.-Ltd.png',
  },
  {
    name: 'Sand Castle Beach Resort',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Sand-Castle-Beach-Resort.png',
  },
  { name: 'Shoishob', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Shoishob.png' },
  { name: 'Sana Plastic', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Sana-Plastic.png' },
  {
    name: 'N.M Group Bangladesh',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/N.M-Group-Bangladesh.png',
  },
  {
    name: 'Remains ORWA',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Remains-_-ORWA.png',
  },
  { name: 'Women In IP', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Women-In-IP.png' },
  {
    name: 'Plus Group Bangladesh',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Plus-Group-Bangladesh.png',
  },
  { name: 'Queen Angels', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Queen-Angels.png' },
  { name: 'Moon E Meen', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Moon-E-Meen.png' },
  {
    name: 'Lighthouse Bangladesh NGO',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Lighthouse-Bangladesh-NGO.png',
  },
  { name: 'Macomm', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Macomm.png' },
  { name: 'Markedium', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Markedium.png' },
  {
    name: 'Mustache Digital',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Mustache-Digital.png',
  },
  { name: 'LCSCF', logo: 'https://zaynco.com/wp-content/uploads/2023/01/LCSCF.png' },
  {
    name: 'Jessore Dairy',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Jessore-Dairy.png',
  },
  {
    name: 'Wolora Ashfaque Associates',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Wolora-Ashfaque-Associates.png',
  },
  { name: 'Tung Tang', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Tung-Tang.png' },
  { name: 'Trendy Hub', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Trendy-Hub.png' },
  { name: 'The Kite', logo: 'https://zaynco.com/wp-content/uploads/2023/01/The-Kite.png' },
  { name: 'Splash', logo: 'https://zaynco.com/wp-content/uploads/2023/01/Splash.png' },
  {
    name: 'Normand Residential',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Normand-Residential.png',
  },
  {
    name: 'Gazipur Pourashava',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Gazipur-Pourashava.png',
  },
  {
    name: 'Glenrich International School',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Glenrich-International-School.png',
  },
  {
    name: 'FV Bangladesh',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/FV-Bangladesh.png',
  },
  { name: 'BK Flowers', logo: 'https://zaynco.com/wp-content/uploads/2023/01/BK-Flowers.png' },
  {
    name: 'Aristo Corporation Limited',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Aristo-Corporation-Limited.png',
  },
  {
    name: 'Bookworm Bangladesh',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Bookworm-Bangladesh.png',
  },
  {
    name: 'Colorplus Masterbatch',
    logo: 'https://zaynco.com/wp-content/uploads/2023/01/Colorplus-Masterbatch.png',
  },
  { name: 'NSU Yes', logo: 'https://zaynco.com/wp-content/uploads/2023/01/NSU-Yes.png' },
];

async function downloadAndOptimizeImage(url: string, originalName: string): Promise<string | null> {
  try {
    console.log(`Downloading: ${url}`);
    const res = await fetch(url);
    if (!res.ok) {
      console.warn(`Failed to download ${url}: ${res.statusText}`);
      return null;
    }
    const buffer = Buffer.from(await res.arrayBuffer());

    const baseSlug = toSeoSlug(originalName);
    const seoSlug = uniqueSeoSlug(baseSlug);
    const savedFileName = `${seoSlug}.webp`;
    const outPath = path.join(UPLOADS_DIR, savedFileName);

    // Convert to WebP via sharp
    const pipeline = sharp(buffer, { failOnError: false, limitInputPixels: 16777216 });
    const info = await pipeline.webp({ quality: 82, effort: 4, lossless: false }).toFile(outPath);

    const stat = fs.statSync(outPath);
    const id = crypto.randomUUID();
    const fileUrl = `/uploads/${savedFileName}`;
    const defaultAlt = baseSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    // Insert into media table
    await db.insert(media).values({
      id,
      file_name: originalName,
      seo_slug: seoSlug,
      alt_text: defaultAlt,
      title: defaultAlt,
      caption: '',
      url: fileUrl,
      file_type: 'image/webp',
      size_bytes: stat.size,
      width: info.width,
      height: info.height,
    });

    console.log(`Successfully saved and registered: ${fileUrl}`);
    return fileUrl;
  } catch (error) {
    console.error(`Error downloading/optimizing ${url}:`, error);
    return null;
  }
}

async function main() {
  try {
    console.log('--- Starting Profile Image Seeding ---');

    // 1. Download & register portfolio items
    const seededPortfolioItems: { name: string; img: string }[] = [];
    for (const item of PORTFOLIO_ITEMS) {
      const originalFileName = path.basename(item.img);
      const localUrl = await downloadAndOptimizeImage(item.img, originalFileName);
      seededPortfolioItems.push({
        name: item.name,
        img: localUrl || item.img, // fallback to remote URL if download fails
      });
    }

    // 2. Download & register client logos
    const seededClientItems: { name: string; logo: string }[] = [];
    for (const item of CLIENTS) {
      const originalFileName = path.basename(item.logo);
      const localUrl = await downloadAndOptimizeImage(item.logo, originalFileName);
      seededClientItems.push({
        name: item.name,
        logo: localUrl || item.logo, // fallback to remote URL if download fails
      });
    }

    // 3. Fetch existing profile page content
    console.log('Fetching profile page record...');
    const [profilePage] = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);

    if (!profilePage) {
      console.error('Profile page not found in database! Run seed:pages first.');
      process.exit(1);
    }

    const currentContent = (profilePage.content_json as Record<string, any>) || {};

    // 4. Update the content_json with fully seeded local arrays
    const updatedContent = {
      ...currentContent,
      portfolio: {
        ...(currentContent.portfolio || {}),
        label: currentContent.portfolio?.label || 'Client Success',
        h2: currentContent.portfolio?.h2 || 'Our Project Works',
        intro:
          currentContent.portfolio?.intro ||
          'A selection of software platforms, corporate web portals, and custom system solutions designed and executed by our distributed team.',
        items: seededPortfolioItems,
      },
      clients: {
        ...(currentContent.clients || {}),
        label: currentContent.clients?.label || 'Collaborations',
        h2: currentContent.clients?.h2 || 'Our Valued Clients',
        intro:
          currentContent.clients?.intro ||
          'We engineer solutions for forward-thinking enterprises, NGOs, retail networks, and financial institutions globally.',
        items: seededClientItems,
      },
    };

    // 5. Update database record
    await db.update(pages).set({ content_json: updatedContent }).where(eq(pages.slug, 'profile'));

    console.log('Successfully updated profile page content_json with local media references!');
  } catch (error) {
    console.error('Fatal seeding error:', error);
  } finally {
    await pool.end();
    console.log('Pool closed.');
  }
}

main();
