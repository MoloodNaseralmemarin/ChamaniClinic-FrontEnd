import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ImageGalleryData } from '../../services/image-gallery-data';
import { ImageGallery } from './image-gallery';

describe('ImageGallery', () => {
  let component: ImageGallery;
  let fixture: ComponentFixture<ImageGallery>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImageGallery],
      providers: [
        provideZonelessChangeDetection(),
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: ImageGalleryData, useValue: { getAll: () => of([]) } }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(ImageGallery);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load an empty gallery', () => {
    expect(component).toBeTruthy();
    expect(component.images()).toEqual([]);
  });
});
