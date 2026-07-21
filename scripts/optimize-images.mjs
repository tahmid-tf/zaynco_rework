import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const images = [
  // HomePage.tsx
  {
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&h=600&fit=crop&auto=format',
    out: 'public/img/home-about.webp',
    w: 600,
    h: 600,
  },
  {
    url: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=640&h=360&fit=crop&auto=format',
    out: 'public/img/home-contact.webp',
    w: 640,
    h: 360,
  },
  // _shared.tsx - Services & Products
  {
    url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&h=640&fit=crop&auto=format',
    out: 'public/img/services/web-dev.webp',
    w: 1200,
    h: 640,
  },
  {
    url: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1200&h=640&fit=crop&auto=format',
    out: 'public/img/services/mobile-dev.webp',
    w: 1200,
    h: 640,
  },
  {
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=640&fit=crop&auto=format',
    out: 'public/img/services/cloud-infra.webp',
    w: 1200,
    h: 640,
  },
  {
    url: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1200&h=640&fit=crop&auto=format',
    out: 'public/img/services/data-ai.webp',
    w: 1200,
    h: 640,
  },
  {
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&h=640&fit=crop&auto=format',
    out: 'public/img/services/ui-ux.webp',
    w: 1200,
    h: 640,
  },
  {
    url: 'https://images.unsplash.com/photo-1494707902641-cba4d928df05?w=1200&h=640&fit=crop&auto=format',
    out: 'public/img/products/product-1.webp',
    w: 1200,
    h: 640,
  },
  {
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=640&fit=crop&auto=format',
    out: 'public/img/products/product-2.webp',
    w: 1200,
    h: 640,
  },
  {
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=640&fit=crop&auto=format',
    out: 'public/img/products/product-3.webp',
    w: 1200,
    h: 640,
  },
];

async function main() {
  for (const img of images) {
    console.log(`Processing ${img.url} -> ${img.out}`);
    try {
      const res = await fetch(img.url);
      const buffer = await res.arrayBuffer();
      const outPath = path.resolve(process.cwd(), img.out);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      await sharp(Buffer.from(buffer)).resize(img.w, img.h).webp({ quality: 80 }).toFile(outPath);
    } catch (e) {
      console.error(e);
    }
  }
}
main();
