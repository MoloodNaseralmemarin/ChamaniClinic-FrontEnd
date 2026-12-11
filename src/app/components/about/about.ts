import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SiteSettingsData } from '../../services/site-settings-data';
import { resolveAssetUrl } from '../../utils/asset-url';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './about.html',
  styleUrl: './about.scss'
})
export class About {
  constructor(readonly siteSettings: SiteSettingsData) { this.siteSettings.load(); }

  resolveAssetUrl(value: string | null | undefined): string {
    return resolveAssetUrl(value);
  }
}
