/**
 * Measures the visible part of a logo image so logos with different built-in padding and
 * proportions can be drawn at the same optical size.
 */
export type LogoBounds = {
  /** Visible box as fractions of the image's natural width and height. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Width ÷ height of the visible box, in natural pixels. */
  aspect: number;
  /** Share of the visible box covered by artwork (0–1): heavy marks read larger. */
  density: number;
};

const MEASURE_SIZE = 240;
const cache = new Map<string, Promise<LogoBounds | null>>();

function isInk(data: Uint8ClampedArray, index: number, minAlpha: number) {
  const alpha = data[index + 3];
  if (alpha < minAlpha) return false;
  // Near-white pixels count as background, for logos exported on a white canvas.
  return Math.min(data[index], data[index + 1], data[index + 2]) < 242;
}

async function measure(src: string, minAlpha: number): Promise<LogoBounds | null> {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  await image.decode();
  const { naturalWidth, naturalHeight } = image;
  if (!naturalWidth || !naturalHeight) return null;

  const ratio = MEASURE_SIZE / Math.max(naturalWidth, naturalHeight);
  const width = Math.max(1, Math.round(naturalWidth * ratio));
  const height = Math.max(1, Math.round(naturalHeight * ratio));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, width, height);
  // Throws for cross-origin images without CORS; the caller then keeps the plain layout.
  const { data } = context.getImageData(0, 0, width, height);

  let top = height;
  let left = width;
  let right = -1;
  let bottom = -1;
  let ink = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!isInk(data, (y * width + x) * 4, minAlpha)) continue;
      ink += 1;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
  if (right < left || bottom < top) return null;
  // A one-pixel margin keeps faint anti-aliased edges from being cropped.
  left = Math.max(0, left - 1);
  top = Math.max(0, top - 1);
  right = Math.min(width - 1, right + 1);
  bottom = Math.min(height - 1, bottom + 1);

  const boxWidth = right - left + 1;
  const boxHeight = bottom - top + 1;
  return {
    x: left / width,
    y: top / height,
    width: boxWidth / width,
    height: boxHeight / height,
    aspect: ((boxWidth / width) * naturalWidth) / ((boxHeight / height) * naturalHeight),
    density: ink / (boxWidth * boxHeight),
  };
}

/**
 * `minAlpha` sets how opaque a pixel must be to count as artwork. The default keeps soft
 * anti-aliased edges; raise it (to about 250) for logos exported inside a ready-made card with a
 * drop shadow, whose semi-transparent shadow and rounded edge would otherwise count as artwork.
 */
export function getLogoBounds(
  src: string,
  { minAlpha = 24 }: { minAlpha?: number } = {},
): Promise<LogoBounds | null> {
  const key = `${minAlpha}|${src}`;
  let pending = cache.get(key);
  if (!pending) {
    pending = measure(src, minAlpha).catch(() => null);
    cache.set(key, pending);
  }
  return pending;
}

/**
 * Sizes a logo's visible box for equal visual weight. Height falls off gently as logos get
 * wider (pure equal-area sizing makes long wordmarks look too small), and light, airy marks
 * get a small boost over dense, bold ones. The result stays within the maximum box.
 */
export function fitLogo(
  { aspect, density }: Pick<LogoBounds, 'aspect' | 'density'>,
  { baseHeight, maxWidth, maxHeight }: { baseHeight: number; maxWidth: number; maxHeight: number },
) {
  const weight = Math.min(1.14, Math.max(0.88, Math.pow(0.34 / Math.max(density, 0.05), 0.22)));
  let height = baseHeight * Math.pow(aspect, -0.4) * weight;
  let width = height * aspect;
  if (width > maxWidth) {
    width = maxWidth;
    height = width / aspect;
  }
  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspect;
  }
  return { width, height };
}
