import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SiteSettingsData } from '../../services/site-settings-data';

@Component({
  selector: 'app-banner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './banner.html',
  styleUrl: './banner.scss'
})
export class Banner {
  constructor(readonly siteSettings: SiteSettingsData) { this.siteSettings.load(); }
}
