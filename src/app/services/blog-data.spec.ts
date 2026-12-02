import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { BlogData } from './blog-data';

describe('BlogData', () => {
  let service: BlogData;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(BlogData);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests the paginated endpoint with the requested page', () => {
    service.getPaged(2, 6).subscribe(result => {
      expect(result.items).toEqual([]);
      expect(result.page).toBe(2);
    });

    const request = http.expectOne(
      req => req.url === `${environment.apiBaseUrl}/Blogs/paged`
        && req.params.get('page') === '2'
        && req.params.get('pageSize') === '6'
    );
    expect(request.request.method).toBe('GET');
    request.flush({ items: [], page: 2, pageSize: 6, totalCount: 0, totalPages: 0 });
  });

  it('requests a blog by ID', () => {
    service.getById(12).subscribe(blog => expect(blog.id).toBe(12));

    const request = http.expectOne(`${environment.apiBaseUrl}/Blogs/12`);
    expect(request.request.method).toBe('GET');
    request.flush({
      id: 12,
      createdDate: '2026-01-01T00:00:00',
      title: 'Test',
      shortDescription: 'Short',
      fullDescription: 'Full',
      imageUrl: 'test.jpg'
    });
  });
});
