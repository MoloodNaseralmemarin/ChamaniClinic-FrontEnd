import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SiteSettingsData } from '../../services/site-settings-data';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class Footer {
  constructor(readonly siteSettings: SiteSettingsData) { this.siteSettings.load(); }
}
