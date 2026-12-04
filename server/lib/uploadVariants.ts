import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

/** Widths the site may request; anything else falls through to the original file. */
export const UPLOAD_VARIANT_WIDTHS = [160, 320, 480, 640, 960, 1280] as const;

const ALLOWED_WIDTHS = new Set<number>(UPLOAD_VARIANT_WIDTHS);
const RESIZABLE = /\.(webp|jpe?g|png)$/i;

/**
 * Serves `/uploads/<file>?w=<width>` as a resized WebP, so pages can request CMS images at the
 * size they are displayed instead of the full upload. Variants are generated once with Sharp,
 * cached on disk outside `uploads/` (the media library scans that folder), and regenerated
 * when the original file changes. Requests without an allowed `w` reach the static handler.
 */
export function uploadVariants(uploadsDir: string, cacheDir: string) {
  const root = path.resolve(uploadsDir);
  const pending = new Map<string, Promise<void>>();

  return async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const width = Number(req.query.w);
    if (!ALLOWED_WIDTHS.has(width)) return next();

    let relativePath: string;
    try {
      relativePath = decodeURIComponent(req.path);
    } catch {
      return next();
    }
    if (!RESIZABLE.test(relativePath)) return next();

    const source = path.resolve(root, '.' + relativePath);
    if (!source.startsWith(root + path.sep)) return next();

    let sourceStat: fs.Stats;
    try {
      sourceStat = await fs.promises.stat(source);
    } catch {
      return next();
    }
    if (!sourceStat.isFile()) return next();

    const target = path.join(
      path.resolve(cacheDir),
      String(width),
      path.relative(root, source).replace(RESIZABLE, '.webp'),
    );

    try {
      const targetStat = await fs.promises.stat(target).catch(() => undefined);
      if (!targetStat || targetStat.mtimeMs < sourceStat.mtimeMs) {
        let job = pending.get(target);
        if (!job) {
          job = (async () => {
            await fs.promises.mkdir(path.dirname(target), { recursive: true });
            const temp = `${target}.${process.pid}.tmp`;
            await sharp(source, { failOnError: false, limitInputPixels: 16777216 })
              .rotate()
              .resize({ width, withoutEnlargement: true })
              .webp({ quality: 80, effort: 4 })
              .toFile(temp);
            await fs.promises.rename(temp, target);
          })().finally(() => pending.delete(target));
          pending.set(target, job);
        }
        await job;
      }

      res.setHeader('Cache-Control', 'public, max-age=2592000');
      res.setHeader('Expires', new Date(Date.now() + 2592000000).toUTCString());
      res.type('image/webp');
      // The cache lives under ".cache", which sendFile rejects unless dotfiles are allowed;
      // the target path is built above from an allowed width and a file inside uploads/.
      res.sendFile(target, { dotfiles: 'allow' });
    } catch (error) {
      console.error('Upload variant failed:', relativePath, error);
      next();
    }
  };
}
