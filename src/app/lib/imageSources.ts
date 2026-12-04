// Widths the server can resize local uploads to (see server/lib/uploadVariants.ts).
const UPLOAD_WIDTHS = [160, 320, 480, 640, 960, 1280];

/**
 * Builds a `srcset` for images we can request at other widths: local `/uploads/` files through
 * the resize endpoint, and Unsplash URLs through their `w`/`h` parameters. Returns undefined for
 * anything else, so the plain `src` is used.
 */
export function responsiveSrcSet(src: string, widths: readonly number[] = [320, 640, 960]) {
  if (src.startsWith('/uploads/') && !/[?#]/.test(src)) {
    return widths
      .filter((width) => UPLOAD_WIDTHS.includes(width))
      .map((width) => `${src}?w=${width} ${width}w`)
      .join(', ');
  }

  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return undefined;
  }
  const baseWidth = Number(url.searchParams.get('w'));
  if (url.hostname !== 'images.unsplash.com' || !baseWidth) return undefined;
  const baseHeight = Number(url.searchParams.get('h'));
  return widths
    .map((width) => {
      url.searchParams.set('w', String(width));
      if (baseHeight) url.searchParams.set('h', String(Math.round((width * baseHeight) / baseWidth)));
      return `${url.href} ${width}w`;
    })
    .join(', ');
}
