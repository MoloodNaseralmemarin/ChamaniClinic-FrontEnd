import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SiteSettingsData } from '../../services/site-settings-data';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {
  constructor(readonly siteSettings: SiteSettingsData) {
    this.siteSettings.load();
  }

  getPhoneHref(phoneNumber: string): string {
    const normalizedPhone = phoneNumber.replace(/[^\d+]/g, '');
    return normalizedPhone ? `tel:${normalizedPhone}` : '';
  }
}
