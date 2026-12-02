import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ImageGalleryDto } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ImageGalleryData {
  private readonly apiUrl = `${environment.apiBaseUrl}/ImageGallery`;

  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<ImageGalleryDto[]> {
    return this.http.get<ImageGalleryDto[]>(this.apiUrl);
  }
}
