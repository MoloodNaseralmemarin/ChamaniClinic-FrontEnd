import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SiteSettingsData } from '../../services/site-settings-data';
import { resolveAssetUrl } from '../../utils/asset-url';
import { ImageFormat, imageSrcset } from '../../utils/responsive-image';

const LOGO_FALLBACK = '/images/logo.jpg';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {
  constructor(readonly siteSettings: SiteSettingsData) { this.siteSettings.load(); }

  resolveAssetUrl(value: string | null | undefined): string {
    return resolveAssetUrl(value);
  }

  logoImage(): string {
    return this.resolveAssetUrl(this.siteSettings.settings()?.logoUrl) || LOGO_FALLBACK;
  }

  srcset(value: string | null | undefined, format: ImageFormat): string {
    return imageSrcset(value, format);
  }
}
