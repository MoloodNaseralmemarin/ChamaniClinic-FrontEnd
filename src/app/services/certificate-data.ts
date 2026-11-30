import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CertificateDto } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class CertificateData {
  private readonly apiUrl = `${environment.apiBaseUrl}/Certificates`;

  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<CertificateDto[]> {
    return this.http.get<CertificateDto[]>(this.apiUrl);
  }
}
