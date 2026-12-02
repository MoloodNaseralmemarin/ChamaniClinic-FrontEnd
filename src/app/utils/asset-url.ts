import { environment } from '../../environments/environment';

/**
 * Resolves media paths returned by the API against the API host.
 * Absolute URLs are preserved; root-relative and relative paths are
 * resolved against the site's origin so they don't accidentally point
 * to the Angular route currently being viewed.
 */
export function resolveAssetUrl(value: string | null | undefined): string {
  const path = value?.trim();
  if (!path) return '';

  try {
    const apiOrigin = new URL(environment.apiBaseUrl).origin;
    return new URL(path, apiOrigin).toString();
  } catch {
    return path;
  }
}
