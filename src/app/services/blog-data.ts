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

  /**
   * Resolve API image paths consistently for list, detail and SEO metadata.
   * Absolute URLs are preserved; relative paths are served from the API host root.
   */
  resolveImageUrl(imageUrl: string | null | undefined): string {
    const value = imageUrl?.trim();
    if (!value) return '/images/blog-placeholder.webp';

    try {
      return new URL(value, `${this.assetOrigin}/`).toString();
    } catch {
      return '/images/blog-placeholder.webp';
    }
  }
}
