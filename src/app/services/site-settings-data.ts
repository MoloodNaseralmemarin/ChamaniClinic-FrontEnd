import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { SiteSettingsDto } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class SiteSettingsData {
  private readonly apiUrl = `${environment.apiBaseUrl}/SiteSettings/public`;
  readonly settings = signal<SiteSettingsDto | null>(null);
  private loading?: Observable<SiteSettingsDto>;

  constructor(private readonly http: HttpClient) {}

  load(): void {
    if (this.settings() || this.loading) return;
    this.loading = this.http.get<SiteSettingsDto>(this.apiUrl).pipe(
      tap(settings => this.settings.set(settings))
    );
    this.loading.subscribe({
      error: error => {
        console.error('خطا در دریافت تنظیمات عمومی سایت:', error);
        this.loading = undefined;
      },
      complete: () => { this.loading = undefined; }
    });
  }
}
