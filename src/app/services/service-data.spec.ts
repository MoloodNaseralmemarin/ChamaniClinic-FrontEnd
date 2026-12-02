import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { ServiceData } from './service-data';

describe('ServiceData', () => {
  let service: ServiceData;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ServiceData);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('requests the services list', () => {
    service.getServices().subscribe(items => expect(items.length).toBe(1));
    const request = http.expectOne(`${environment.apiBaseUrl}/Services`);
    expect(request.request.method).toBe('GET');
    request.flush([{ id: 1, title: 'Service', description: 'Description' }]);
  });

  it('requests one service by ID', () => {
    service.getById(7).subscribe(item => expect(item.id).toBe(7));
    const request = http.expectOne(`${environment.apiBaseUrl}/Services/7`);
    expect(request.request.method).toBe('GET');
    request.flush({ id: 7, title: 'Service', description: 'Full description' });
  });
});
