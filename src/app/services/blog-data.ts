import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BlogDto, PagedResult } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class BlogData {
  private readonly apiUrl = `${environment.apiBaseUrl}/Blogs`;
  private readonly assetOrigin = new URL(environment.apiBaseUrl).origin;

  constructor(private readonly http: HttpClient) {}

  getPaged(page = 1, pageSize = 6): Observable<PagedResult<BlogDto>> {
    const params = new HttpParams().set('page', page).set('pageSize', pageSize);
    return this.http.get<PagedResult<BlogDto>>(`${this.apiUrl}/paged`, { params });
  }

  getById(id: number): Observable<BlogDto> {
    return this.http.get<BlogDto>(`${this.apiUrl}/${id}`);
  }

  /** Resolve relative and absolute API image paths consistently across the site. */
  resolveImageUrl(imageUrl: string | null | undefined): string {
    const value = imageUrl?.trim();
    if (!value) return '/images/img.jpg';

    try {
      const resolved = new URL(value, `${this.assetOrigin}/`);
      // Development URLs must not leak into production HTML/metadata.
      if (resolved.hostname === 'localhost' || resolved.hostname === '127.0.0.1') {
        return new URL(`${resolved.pathname}${resolved.search}`, `${this.assetOrigin}/`).toString();
      }
      return resolved.toString();
    } catch {
      return '/images/img.jpg';
    }
  }
}
