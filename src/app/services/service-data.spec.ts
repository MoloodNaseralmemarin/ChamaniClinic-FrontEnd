import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { ServiceData } from './service-data';

describe('ServiceData', () => {
  let service: ServiceData;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ServiceData);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests the services endpoint', () => {
    service.getServices().subscribe(items => expect(items.length).toBe(1));

    const request = http.expectOne(`${environment.apiBaseUrl}/Services`);
    expect(request.request.method).toBe('GET');
    request.flush([{ title: 'Service', description: 'Description' }]);
  });
});
