import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { BlogData } from './services/blog-data';
import { CertificateData } from './services/certificate-data';
import { ServiceData } from './services/service-data';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideZonelessChangeDetection(),
        { provide: PLATFORM_ID, useValue: 'server' },
        {
          provide: BlogData,
          useValue: {
            getPaged: () => of({ items: [], page: 1, pageSize: 6, totalCount: 0, totalPages: 0 })
          }
        },
        { provide: CertificateData, useValue: { getAll: () => of([]) } },
        { provide: ServiceData, useValue: { getServices: () => of([]) } }
      ]
    }).compileComponents();
  });

  function createRenderedApp(): HTMLElement {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the clinic home sections', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-header')).toBeTruthy();
    expect(compiled.querySelector('#blog')).toBeTruthy();
  });
});
