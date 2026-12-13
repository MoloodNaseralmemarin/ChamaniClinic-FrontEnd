import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SiteSettingsData } from '../../services/site-settings-data';
import { resolveAssetUrl } from '../../utils/asset-url';
import { ImageFormat, imageSrcset } from '../../utils/responsive-image';

const FOOTER_IMAGE_FALLBACK = '/images/footer/footer-1500.webp';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class Footer {
  constructor(readonly siteSettings: SiteSettingsData) { this.siteSettings.load(); }

  resolveAssetUrl(value: string | null | undefined): string {
    return resolveAssetUrl(value);
  }

  footerImage(): string {
    const site = this.siteSettings.settings();
    return this.resolveAssetUrl(site?.footerImageWebpUrl || site?.footerImageUrl) || FOOTER_IMAGE_FALLBACK;
  }

  srcset(value: string | null | undefined, format: ImageFormat): string {
    return imageSrcset(value, format);
  }
}
