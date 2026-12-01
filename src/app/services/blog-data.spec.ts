import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { BlogData } from './blog-data';

describe('BlogData', () => {
  let service: BlogData;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(BlogData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
