import { IMAGE_SETS, ResponsiveImageSet } from './image-manifest';

export type ImageFormat = 'avif' | 'webp';

const BY_LOWER_PATH = new Map(
  Object.entries(IMAGE_SETS).map(([path, set]) => [path.toLowerCase(), set])
);

/**
 * Same file name in another folder (the CMS returns e.g. `/images/hero-background.webp`
 * while the file lives in `/images/optimized/hero/`). Only used when the name is unique.
 */
const BY_FILE_NAME = new Map<string, ResponsiveImageSet | null>();
for (const [path, set] of Object.entries(IMAGE_SETS)) {
  const name = path.split('/').pop()?.toLowerCase();
  if (!name) continue;
  BY_FILE_NAME.set(name, BY_FILE_NAME.has(name) ? null : set);
}

/** The CMS sometimes serves the AVIF/JPG copy of a file we generated variants for. */
const FORMAT_ALIASES: Record<string, string[]> = {
  '.avif': ['.webp'],
  '.png': ['.webp'],
  '.jpeg': ['.jpg']
};

/**
 * Reduces any asset value returned by the API (absolute URL, root-relative or
 * relative path) to the pathname used as the manifest key.
 */
function toPathname(value: string | null | undefined): string {
  const raw = value?.trim();
  if (!raw) return '';
  try {
    return new URL(raw.replace(/\\/g, '/'), 'https://manifest.invalid').pathname;
  } catch {
    return '';
  }
}

/** Responsive variant set for a known image, if one was generated. */
export function imageSet(value: string | null | undefined): ResponsiveImageSet | undefined {
  const pathname = toPathname(value);
  if (!pathname) return undefined;

  const lower = pathname.toLowerCase();
  const direct = IMAGE_SETS[pathname] ?? BY_LOWER_PATH.get(lower);
  if (direct) return direct;

  // Same file name published from another folder.
  const name = lower.split('/').pop();
  if (name && BY_FILE_NAME.get(name)) return BY_FILE_NAME.get(name) ?? undefined;

  // Same file published in another format (footer-1500.avif -> footer-1500.webp).
  const dot = name?.lastIndexOf('.') ?? -1;
  if (name && dot > 0) {
    const extension = name.slice(dot);
    const alias = FORMAT_ALIASES[extension];
    if (alias) {
      for (const candidate of alias) {
        const swapped = BY_FILE_NAME.get(name.slice(0, dot) + candidate);
        if (swapped) return swapped;
        const byPath = BY_LOWER_PATH.get(lower.slice(0, lower.lastIndexOf('.')) + candidate);
        if (byPath) return byPath;
      }
    }
  }

  return undefined;
}

/** Builds a `srcset` attribute value, or '' when the image has no variants. */
export function imageSrcset(
  value: string | null | undefined,
  format: ImageFormat = 'webp'
): string {
  const set = imageSet(value);
  if (!set) return '';
  return set.variants.map(variant => `${variant[format]} ${variant.width}w`).join(', ');
}

/** Intrinsic dimensions of the largest variant, useful for width/height attrs. */
export function imageSize(
  value: string | null | undefined
): { width: number; height: number } | undefined {
  const set = imageSet(value);
  return set ? { width: set.width, height: set.height } : undefined;
}
