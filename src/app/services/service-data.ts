import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ServiceDto } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ServiceData {
  private readonly apiUrl = `${environment.apiBaseUrl}/Services`;

  constructor(private readonly http: HttpClient) {}

  getServices(): Observable<ServiceDto[]> {
    return this.http.get<ServiceDto[]>(this.apiUrl);
  }

  getById(id: number): Observable<ServiceDto> {
    return this.http.get<ServiceDto>(`${this.apiUrl}/${id}`);
  }
}
