import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SiteSettingsData } from '../../services/site-settings-data';
import { resolveAssetUrl } from '../../utils/asset-url';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {
  constructor(readonly siteSettings: SiteSettingsData) { this.siteSettings.load(); }

  public resolveAssetUrl(value: string | null | undefined): string {
    return resolveAssetUrl(value);
  }
}
