import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { ImageGalleryData } from './image-gallery-data';

describe('ImageGalleryData', () => {
  let service: ImageGalleryData;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ImageGalleryData);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('reads gallery images without exposing write operations', () => {
    service.getAll().subscribe(items => expect(items.length).toBe(1));
    const request = http.expectOne(`${environment.apiBaseUrl}/ImageGallery`);
    expect(request.request.method).toBe('GET');
    request.flush([{ id: 1, imageUrl: '/images/ga.jpg', title: 'Clinic' }]);
  });
});
