import { Component } from '@angular/core';
import { SiteSettingsData } from '../../services/site-settings-data';
import { resolveAssetUrl } from '../../utils/asset-url';
import { ImageFormat, imageSrcset } from '../../utils/responsive-image';

const DOCTOR_DESKTOP_FALLBACK = '/images/banner/doctor-full.webp';
const DOCTOR_MOBILE_FALLBACK = '/images/banner/doctor-full-mobile.webp';

@Component({
  selector: 'app-about',
  standalone: true,
  templateUrl: './about.html',
  styleUrl: './about.scss'
})
export class About {
  constructor(readonly siteSettings: SiteSettingsData) { this.siteSettings.load(); }

  resolveAssetUrl(value: string | null | undefined): string {
    return resolveAssetUrl(value);
  }

  doctorDesktopImage(): string {
    return this.resolveAssetUrl(this.siteSettings.settings()?.doctorDesktopImageUrl) || DOCTOR_DESKTOP_FALLBACK;
  }

  doctorMobileImage(): string {
    return this.resolveAssetUrl(this.siteSettings.settings()?.doctorMobileImageUrl) || DOCTOR_MOBILE_FALLBACK;
  }

  srcset(value: string | null | undefined, format: ImageFormat): string {
    return imageSrcset(value, format);
  }
}
