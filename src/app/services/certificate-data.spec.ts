import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { CertificateData } from './certificate-data';

describe('CertificateData', () => {
  let service: CertificateData;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(CertificateData);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests the certificates endpoint', () => {
    service.getAll().subscribe(items => expect(items.length).toBe(1));

    const request = http.expectOne(`${environment.apiBaseUrl}/Certificates`);
    expect(request.request.method).toBe('GET');
    request.flush([{ imageUrl: 'certificate.jpg', title: 'Certificate' }]);
  });
});
