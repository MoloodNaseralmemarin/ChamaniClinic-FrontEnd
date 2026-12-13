import { IMAGE_SETS, ResponsiveImageSet } from './image-manifest';

export type ImageFormat = 'avif' | 'webp';

const BY_LOWER_PATH = new Map(
  Object.entries(IMAGE_SETS).map(([path, set]) => [path.toLowerCase(), set])
);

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
  return IMAGE_SETS[pathname] ?? BY_LOWER_PATH.get(pathname.toLowerCase());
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
