import { Component } from '@angular/core';
import { SiteSettingsData } from '../../services/site-settings-data';
import { resolveAssetUrl } from '../../utils/asset-url';
import { ImageFormat, imageSrcset } from '../../utils/responsive-image';

const HERO_DESKTOP_FALLBACK = '/images/optimized/hero/hero-background-1410.webp';
const HERO_MOBILE_FALLBACK = '/images/optimized/hero/hero-background-mobile-768.webp';

@Component({
  selector: 'app-banner',
  standalone: true,
  templateUrl: './banner.html',
  styleUrl: './banner.scss'
})
export class Banner {
  constructor(readonly siteSettings: SiteSettingsData) { this.siteSettings.load(); }

  resolveAssetUrl(value: string | null | undefined): string {
    return resolveAssetUrl(value);
  }

  /**
   * Keeps a local hero in the initial HTML (server render and slow API) so the
   * LCP image is discovered immediately; the CMS image replaces it once loaded.
   */
  heroDesktopImage(): string {
    return this.resolveAssetUrl(this.siteSettings.settings()?.heroDesktopImageUrl) || HERO_DESKTOP_FALLBACK;
  }

  heroMobileImage(): string {
    return this.resolveAssetUrl(this.siteSettings.settings()?.heroMobileImageUrl) || HERO_MOBILE_FALLBACK;
  }

  srcset(value: string | null | undefined, format: ImageFormat): string {
    return imageSrcset(value, format);
  }
}
