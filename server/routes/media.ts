import { Router, Response, Request } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';
import { db } from '../db';
import { media, articles } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, desc } from 'drizzle-orm';
import * as crypto from 'crypto';

// Limit Sharp to 2 concurrent threads to avoid server CPU starvation
sharp.concurrency(2);

const router = Router();

// ── Uploads directory ─────────────────────────────────────────────────────────
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// ── SEO slug generator ────────────────────────────────────────────────────────
// Converts any filename into a lowercase, hyphenated, SEO-friendly slug.
// e.g. "My Photo 2024!.jpg" → "my-photo-2024"
function toSeoSlug(raw: string): string {
  const baseName = path.basename(raw, path.extname(raw));
  return baseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') // replace non-alphanumeric with hyphens
    .replace(/^-+|-+$/g, '') // strip leading/trailing hyphens
    .substring(0, 120); // max 120 chars for URL safety
}

// Make the slug unique by appending a short hash if a file already exists
function uniqueSeoSlug(base: string): string {
  const suffix = crypto.randomBytes(3).toString('hex'); // 6 hex chars
  return `${base}-${suffix}`;
}

// Helper: resolve relative media URL (e.g. /uploads/team/foo.jpg or /img/articles/bar.webp) to disk path
function resolveMediaFilePath(
  url: string,
  newFileName?: string,
): { diskPath: string; url: string } {
  if (url.startsWith('/img/articles/')) {
    const relativePath = url.replace(/^\/img\/articles\//, '');
    const dir = path.dirname(relativePath);
    const fname = newFileName || path.basename(relativePath);
    const finalRel = dir && dir !== '.' ? path.join(dir, fname) : fname;
    return {
      diskPath: path.join(process.cwd(), 'public/img/articles', finalRel),
      url: `/img/articles/${finalRel}`,
    };
  } else if (url.startsWith('/uploads/')) {
    const relativePath = url.replace(/^\/uploads\//, '');
    const dir = path.dirname(relativePath);
    const fname = newFileName || path.basename(relativePath);
    const finalRel = dir && dir !== '.' ? path.join(dir, fname) : fname;
    return {
      diskPath: path.join(UPLOADS_DIR, finalRel),
      url: `/uploads/${finalRel}`,
    };
  } else {
    const fname = newFileName || path.basename(url);
    return {
      diskPath: path.join(UPLOADS_DIR, fname),
      url: `/uploads/${fname}`,
    };
  }
}

// ── Multer: use memory storage so Sharp can process before saving ─────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/avif',
      'image/tiff',
      'image/svg+xml',
      'application/pdf',
      'video/mp4',
      'video/quicktime',
    ];
    cb(null, allowed.includes(file.mimetype));
  },
});

// ── Helper: process image to WebP via Sharp ───────────────────────────────────
async function convertToWebP(
  buffer: Buffer,
  mimeType: string,
  outPath: string,
): Promise<{ size: number; width: number; height: number }> {
  // Limit image dimensions to 16 megapixels to prevent decompression bomb DoS
  const pipeline = sharp(buffer, { failOnError: false, limitInputPixels: 16777216 });

  // Only use quality compression for raster images, not GIFs or PDFs
  if (
    ['image/jpeg', 'image/jpg', 'image/png', 'image/tiff', 'image/avif', 'image/webp'].includes(
      mimeType,
    )
  ) {
    const info = await pipeline
      .webp({ quality: 82, effort: 4, lossless: false }) // quality 82 = excellent balance
      .toFile(outPath);
    const stat = fs.statSync(outPath);
    return { size: stat.size, width: info.width, height: info.height };
  }

  // GIF — keep as-is (WebP animation support is complex; save original)
  fs.writeFileSync(outPath.replace('.webp', '.gif'), buffer);
  const stat = fs.statSync(outPath.replace('.webp', '.gif'));
  return { size: stat.size, width: 0, height: 0 };
}

// ── GET /api/bossman/media ────────────────────────────────────────────────────
router.get('/', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const results = await db.select().from(media).orderBy(desc(media.uploaded_at));
    res.json(results);
  } catch (error) {
    console.error('Error fetching media:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ── POST /api/bossman/media ───────────────────────────────────────────────────
// Accepts: multipart/form-data with field "file" (one at a time)
// Returns: the saved media record
router.post(
  '/',
  requireAdmin,
  upload.single('file'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const id = crypto.randomUUID();
    const isImage = req.file.mimetype.startsWith('image/');

    // Generate SEO slug from the original filename
    const baseSlug = toSeoSlug(req.file.originalname);
    const seoSlug = uniqueSeoSlug(baseSlug);

    let savedFileName: string;
    let fileType: string;
    let sizeBytes: number;
    let width = 0;
    let height = 0;

    try {
      if (isImage && req.file.mimetype !== 'image/gif' && req.file.mimetype !== 'image/svg+xml') {
        // Convert to WebP and save with SEO slug filename
        savedFileName = `${seoSlug}.webp`;
        const outPath = path.join(UPLOADS_DIR, savedFileName);
        const result = await convertToWebP(req.file.buffer, req.file.mimetype, outPath);
        fileType = 'image/webp';
        sizeBytes = result.size;
        width = result.width;
        height = result.height;
      } else {
        // Non-image (PDF, GIF) — save as-is with SEO slug
        const ext = path.extname(req.file.originalname).toLowerCase() || '.bin';
        savedFileName = `${seoSlug}${ext}`;
        fs.writeFileSync(path.join(UPLOADS_DIR, savedFileName), req.file.buffer);
        fileType = req.file.mimetype;
        sizeBytes = req.file.buffer.length;
      }

      // Build public URL (served statically by Express)
      const fileUrl = `/uploads/${savedFileName}`;

      // Auto-generate default alt text from the SEO slug (capitalized words)
      const defaultAlt = baseSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

      await db.insert(media).values({
        id,
        file_name: req.file.originalname,
        seo_slug: seoSlug,
        alt_text: defaultAlt,
        title: defaultAlt,
        caption: '',
        url: fileUrl,
        file_type: fileType,
        size_bytes: sizeBytes,
        width: width || undefined,
        height: height || undefined,
      });

      const [record] = await db.select().from(media).where(eq(media.id, id)).limit(1);
      res.json({ success: true, ...record });
    } catch (error) {
      console.error('Error processing/saving media:', error);
      res.status(500).json({ error: 'Failed to process file' });
    }
  },
);

// ── PUT /api/bossman/media/:id ────────────────────────────────────────────────
// Update SEO metadata fields only (alt_text, title, caption, seo_slug)
router.put(
  '/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const { alt_text, title, caption, seo_slug } = req.body;
    try {
      await db
        .update(media)
        .set({
          alt_text: alt_text || '',
          title: title || '',
          caption: caption || '',
          seo_slug: seo_slug || '',
        })
        .where(eq(media.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error('Error updating media:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// ── POST /api/bossman/media/bulk-optimize ──────────────────────────────────────
router.post('/bulk-optimize', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const list = await db.select().from(media);
    const targets = list.filter(
      (m) =>
        m.file_type &&
        m.file_type.startsWith('image/') &&
        m.file_type !== 'image/webp' &&
        m.file_type !== 'image/svg+xml' &&
        m.file_type !== 'image/gif',
    );

    let count = 0;
    let failedCount = 0;

    for (const m of targets) {
      try {
        const isArticleImage = m.url ? m.url.startsWith('/img/articles/') : false;
        const slugBase = m.seo_slug || toSeoSlug(m.title || 'image');
        const newFileName = `${slugBase}.webp`;
        const { diskPath: oldPath } = resolveMediaFilePath(m.url);

        if (!oldPath || !fs.existsSync(oldPath)) {
          failedCount++;
          continue;
        }

        const { diskPath: newPath, url: newUrl } = resolveMediaFilePath(m.url, newFileName);

        const buffer = fs.readFileSync(oldPath);
        if (!buffer || buffer.length === 0) {
          failedCount++;
          continue;
        }

        const info = await sharp(buffer, { failOnError: false, limitInputPixels: 16777216 })
          .webp({ quality: 82, effort: 4 })
          .toFile(newPath);

        const stat = fs.statSync(newPath);

        // Delete old file if different path
        if (oldPath !== newPath && fs.existsSync(oldPath)) {
          try {
            fs.unlinkSync(oldPath);
          } catch {}
        }

        await db
          .update(media)
          .set({
            url: newUrl,
            file_type: 'image/webp',
            size_bytes: stat.size,
            width: info.width || null,
            height: info.height || null,
          })
          .where(eq(media.id, m.id));

        // Sync the articles table too
        if (isArticleImage && m.url) {
          await db
            .update(articles)
            .set({ image: newUrl, og_image: newUrl })
            .where(eq(articles.image, m.url));
        }

        count++;
      } catch (itemError) {
        console.error(`Bulk optimization failed for media item ${m.id} (${m.url}):`, itemError);
        failedCount++;
      }
    }

    res.json({ success: true, optimizedCount: count, failedCount });
  } catch (error) {
    console.error('Error bulk optimizing media:', error);
    res.status(500).json({ error: 'Failed to bulk optimize' });
  }
});

// ── POST /api/bossman/media/convert/:id ─────────────────────────────────────────
router.post(
  '/convert/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const { targetFormat } = req.body; // 'webp' | 'jpeg' | 'png'

    if (!['webp', 'jpeg', 'png'].includes(targetFormat)) {
      res.status(400).json({ error: 'Invalid target format' });
      return;
    }

    try {
      const records = await db.select().from(media).where(eq(media.id, id)).limit(1);
      const m = records[0];
      if (!m) {
        res.status(404).json({ error: 'File not found' });
        return;
      }

      if (
        !m.file_type.startsWith('image/') ||
        m.file_type === 'image/svg+xml' ||
        m.file_type === 'image/gif'
      ) {
        res.status(400).json({ error: 'This file type cannot be converted' });
        return;
      }

      const isArticleImage = m.url.startsWith('/img/articles/');
      const newExt = targetFormat === 'jpeg' ? 'jpg' : targetFormat;
      const newFileName = `${m.seo_slug}.${newExt}`;
      const { diskPath: oldPath } = resolveMediaFilePath(m.url);
      const { diskPath: newPath, url: newUrl } = resolveMediaFilePath(m.url, newFileName);

      if (!fs.existsSync(oldPath)) {
        res.status(404).json({ error: 'Original file not found on disk' });
        return;
      }

      const buffer = fs.readFileSync(oldPath);
      let info;
      if (targetFormat === 'webp') {
        info = await sharp(buffer, { failOnError: false, limitInputPixels: 16777216 })
          .webp({ quality: 82 })
          .toFile(newPath);
      } else if (targetFormat === 'jpeg') {
        info = await sharp(buffer, { failOnError: false, limitInputPixels: 16777216 })
          .jpeg({ quality: 85 })
          .toFile(newPath);
      } else {
        info = await sharp(buffer, { failOnError: false, limitInputPixels: 16777216 })
          .png({ compressionLevel: 9 })
          .toFile(newPath);
      }

      const stat = fs.statSync(newPath);

      // Delete old file if different
      if (oldPath !== newPath && fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }

      const newMime = `image/${targetFormat}`;

      await db
        .update(media)
        .set({
          url: newUrl,
          file_type: newMime,
          size_bytes: stat.size,
          width: info.width,
          height: info.height,
        })
        .where(eq(media.id, id));

      // Sync the articles table too
      if (isArticleImage) {
        await db
          .update(articles)
          .set({ image: newUrl, og_image: newUrl })
          .where(eq(articles.image, m.url));
      }

      const [updatedRecord] = await db.select().from(media).where(eq(media.id, id)).limit(1);
      res.json({ success: true, record: updatedRecord });
    } catch (error) {
      console.error('Error converting media format:', error);
      res.status(500).json({ error: 'Failed to convert file format' });
    }
  },
);

// ── POST /api/bossman/media/:id/crop-resize ─────────────────────────────────
router.post(
  '/:id/crop-resize',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const { crop, resize, rotate = 0, mode = 'copy' } = req.body;

    try {
      const records = await db.select().from(media).where(eq(media.id, id)).limit(1);
      const m = records[0];
      if (!m) {
        res.status(404).json({ error: 'Media asset not found' });
        return;
      }

      const { diskPath: basePath } = resolveMediaFilePath(m.url);

      if (!fs.existsSync(basePath)) {
        res.status(404).json({ error: 'File not found on disk' });
        return;
      }

      let pipeline = sharp(fs.readFileSync(basePath), {
        failOnError: false,
        limitInputPixels: 16777216,
      });

      if (typeof rotate === 'number' && rotate !== 0) {
        pipeline = pipeline.rotate(rotate);
      }

      if (
        crop &&
        typeof crop.left === 'number' &&
        typeof crop.top === 'number' &&
        crop.width > 0 &&
        crop.height > 0
      ) {
        pipeline = pipeline.extract({
          left: Math.max(0, Math.round(crop.left)),
          top: Math.max(0, Math.round(crop.top)),
          width: Math.round(crop.width),
          height: Math.round(crop.height),
        });
      }

      if (
        resize &&
        (typeof resize.width === 'number' || typeof resize.height === 'number') &&
        ((resize.width && resize.width > 0) || (resize.height && resize.height > 0))
      ) {
        pipeline = pipeline.resize({
          width: resize.width && resize.width > 0 ? Math.round(resize.width) : undefined,
          height: resize.height && resize.height > 0 ? Math.round(resize.height) : undefined,
          fit: 'fill',
        });
      }

      const fileName = path.basename(m.url);
      const isWebP = m.file_type === 'image/webp' || fileName.endsWith('.webp');
      const targetExt = isWebP ? 'webp' : 'jpg';
      let outFileName: string;
      let outPath: string;
      let outUrl: string;

      if (mode === 'overwrite') {
        outFileName = fileName;
        outPath = basePath;
        outUrl = m.url;
      } else {
        const newSlug = uniqueSeoSlug(`${m.seo_slug}-cropped`);
        outFileName = `${newSlug}.${targetExt}`;
        const resolved = resolveMediaFilePath(m.url, outFileName);
        outPath = resolved.diskPath;
        outUrl = resolved.url;
      }

      const tmpPath = outPath + '.tmp.' + Date.now();
      let info;
      if (isWebP) {
        info = await pipeline.webp({ quality: 85 }).toFile(tmpPath);
      } else {
        info = await pipeline.jpeg({ quality: 85 }).toFile(tmpPath);
      }

      if (fs.existsSync(outPath) && mode === 'overwrite') {
        fs.unlinkSync(outPath);
      }
      fs.renameSync(tmpPath, outPath);

      const stat = fs.statSync(outPath);

      if (mode === 'overwrite') {
        await db
          .update(media)
          .set({
            size_bytes: stat.size,
            width: info.width,
            height: info.height,
            uploaded_at: new Date(),
          })
          .where(eq(media.id, id));

        const [updatedRecord] = await db.select().from(media).where(eq(media.id, id)).limit(1);
        res.json({ success: true, record: updatedRecord });
      } else {
        const newId = crypto.randomUUID();
        const newSlug = path.basename(outFileName, path.extname(outFileName));
        const newAlt = `${m.alt_text || m.title} (Cropped)`;

        await db.insert(media).values({
          id: newId,
          file_name: outFileName,
          seo_slug: newSlug,
          alt_text: newAlt,
          title: newAlt,
          caption: m.caption || '',
          url: outUrl,
          file_type: isWebP ? 'image/webp' : 'image/jpeg',
          size_bytes: stat.size,
          width: info.width,
          height: info.height,
        });

        const [newRecord] = await db.select().from(media).where(eq(media.id, newId)).limit(1);
        res.json({ success: true, record: newRecord });
      }
    } catch (error) {
      console.error('Error cropping/resizing media:', error);
      res.status(500).json({ error: 'Failed to crop/resize image' });
    }
  },
);

// ── Helper for recursive directory traversal ─────────────────────────────────
function getAllFilesRecursive(dirPath: string): string[] {
  let results: string[] = [];
  if (!fs.existsSync(dirPath)) return results;
  const list = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const dirent of list) {
    const fullPath = path.join(dirPath, dirent.name);
    if (dirent.isDirectory()) {
      results = results.concat(getAllFilesRecursive(fullPath));
    } else if (dirent.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function getMimeTypeFromExt(ext: string): string {
  const e = ext.toLowerCase().replace('.', '');
  switch (e) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'avif':
      return 'image/avif';
    case 'gif':
      return 'image/gif';
    case 'svg':
      return 'image/svg+xml';
    case 'bmp':
      return 'image/bmp';
    case 'ico':
      return 'image/x-icon';
    case 'tiff':
    case 'tif':
      return 'image/tiff';
    case 'heic':
      return 'image/heic';
    case 'heif':
      return 'image/heif';
    case 'pdf':
      return 'application/pdf';
    case 'doc':
      return 'application/msword';
    case 'docx':
      return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    case 'xls':
      return 'application/vnd.ms-excel';
    case 'xlsx':
      return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    case 'mp4':
      return 'video/mp4';
    case 'webm':
      return 'video/webm';
    case 'mov':
      return 'video/quicktime';
    case 'avi':
      return 'video/x-msvideo';
    case 'mkv':
      return 'video/x-matroska';
    case 'mp3':
      return 'audio/mpeg';
    case 'wav':
      return 'audio/wav';
    default:
      return '';
  }
}

// ── POST /api/bossman/media/sync ─────────────────────────────────────────────
// Scans the uploads/ directory and all subfolders on disk and registers any un-synced files into DB without duplicating
router.post(
  '/sync',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const existingRecords = await db
        .select({ url: media.url, seo_slug: media.seo_slug })
        .from(media);
      const existingUrls = new Set<string>();
      const existingSlugs = new Set<string>();

      for (const r of existingRecords) {
        if (r.url) {
          existingUrls.add(r.url);
          try {
            existingUrls.add(decodeURIComponent(r.url));
          } catch {}
        }
        if (r.seo_slug) existingSlugs.add(r.seo_slug);
      }

      let synced = 0;
      let skipped = 0;

      const filesToProcess: Array<{ filePath: string; url: string }> = [];

      // 1. Scan root uploads directory (and all subfolders recursively)
      if (fs.existsSync(UPLOADS_DIR)) {
        const uploadFiles = getAllFilesRecursive(UPLOADS_DIR);
        for (const fp of uploadFiles) {
          const baseName = path.basename(fp);
          if (baseName.startsWith('.') || baseName.endsWith('.tmp')) continue;
          const relPath = path.relative(UPLOADS_DIR, fp).replace(/\\/g, '/');
          const url = `/uploads/${relPath}`;
          filesToProcess.push({ filePath: fp, url });
        }
      }

      // 2. Scan public/uploads directory if present
      const publicUploadsDir = path.join(process.cwd(), 'public/uploads');
      if (fs.existsSync(publicUploadsDir)) {
        const pubUploadFiles = getAllFilesRecursive(publicUploadsDir);
        for (const fp of pubUploadFiles) {
          const baseName = path.basename(fp);
          if (baseName.startsWith('.') || baseName.endsWith('.tmp')) continue;
          const relPath = path.relative(publicUploadsDir, fp).replace(/\\/g, '/');
          const url = `/uploads/${relPath}`;
          filesToProcess.push({ filePath: fp, url });
        }
      }

      // 3. Scan public/img directory if present
      const publicImgDir = path.join(process.cwd(), 'public/img');
      if (fs.existsSync(publicImgDir)) {
        const pubImgFiles = getAllFilesRecursive(publicImgDir);
        for (const fp of pubImgFiles) {
          const baseName = path.basename(fp);
          if (baseName.startsWith('.') || baseName.endsWith('.tmp')) continue;
          const relPath = path.relative(publicImgDir, fp).replace(/\\/g, '/');
          const url = `/img/${relPath}`;
          filesToProcess.push({ filePath: fp, url });
        }
      }

      for (const item of filesToProcess) {
        try {
          if (existingUrls.has(item.url)) {
            skipped++;
            continue;
          }

          const ext = path.extname(item.filePath);
          const mimeType = getMimeTypeFromExt(ext);
          if (!mimeType) {
            skipped++;
            continue;
          }

          let stat: fs.Stats;
          try {
            stat = fs.statSync(item.filePath);
          } catch {
            skipped++;
            continue;
          }

          let width: number | null = null;
          let height: number | null = null;

          if (mimeType.startsWith('image/') && mimeType !== 'image/svg+xml') {
            try {
              const meta = await sharp(item.filePath, {
                failOnError: false,
                limitInputPixels: 16777216,
              }).metadata();
              width = meta.width || null;
              height = meta.height || null;
            } catch (e) {
              console.warn(`Could not read metadata for image ${item.filePath}:`, e);
            }
          }

          let slug = toSeoSlug(path.basename(item.filePath));
          if (!slug) slug = `file-${Date.now()}`;
          if (existingSlugs.has(slug)) {
            slug = uniqueSeoSlug(slug);
          }
          slug = slug.substring(0, 280);

          const rawTitle = path
            .basename(item.filePath, ext)
            .replace(/[-_]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          let cleanTitle = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);
          if (!cleanTitle) cleanTitle = 'Media File';
          cleanTitle = cleanTitle.substring(0, 480);

          const safeUrl = item.url.substring(0, 480);

          const newId = crypto.randomUUID();
          await db.insert(media).values({
            id: newId,
            seo_slug: slug,
            alt_text: cleanTitle,
            title: cleanTitle,
            caption: '',
            url: safeUrl,
            file_type: mimeType.substring(0, 45),
            size_bytes: Math.round(stat.size),
            width,
            height,
          });

          existingUrls.add(item.url);
          existingUrls.add(safeUrl);
          existingSlugs.add(slug);
          synced++;
        } catch (fileErr) {
          console.error(`Error processing media file ${item.filePath}:`, fileErr);
          skipped++;
        }
      }

      res.json({
        success: true,
        synced,
        skipped,
        totalOnDisk: filesToProcess.length,
      });
    } catch (error) {
      console.error('Error syncing media from disk:', error);
      res.status(500).json({ error: 'Failed to sync disk media' });
    }
  },
);

// ── DELETE /api/bossman/media/:id ─────────────────────────────────────────────
router.delete(
  '/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      const records = await db.select().from(media).where(eq(media.id, id)).limit(1);
      const record = records[0];
      if (!record) {
        res.status(404).json({ error: 'File not found' });
        return;
      }

      // Delete from disk
      const { diskPath } = resolveMediaFilePath(record.url);
      if (fs.existsSync(diskPath)) fs.unlinkSync(diskPath);

      await db.delete(media).where(eq(media.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting media:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

export default router;
