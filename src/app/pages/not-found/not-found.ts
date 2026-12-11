import { Component, Inject, Optional, RESPONSE_INIT } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteSettingsData } from '../../services/site-settings-data';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './not-found.html',
  styleUrl: './not-found.scss',
})
export class NotFound {
  constructor(
    readonly siteSettings: SiteSettingsData,
    @Optional() @Inject(RESPONSE_INIT) responseInit: ResponseInit | null
  ) {
    if (responseInit) responseInit.status = 404;
    this.siteSettings.load();
  }
}
