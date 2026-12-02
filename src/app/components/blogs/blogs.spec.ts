import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { BlogData } from '../../services/blog-data';
import { Blogs } from './blogs';

describe('Blogs', () => {
  let component: Blogs;
  let fixture: ComponentFixture<Blogs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Blogs],
      providers: [provideZonelessChangeDetection(), {
        provide: BlogData,
        useValue: { getPaged: () => of({ items: [], page: 1, pageSize: 3, totalCount: 0, totalPages: 0 }) }
      }]
    }).compileComponents();
    fixture = TestBed.createComponent(Blogs);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load the homepage articles', () => {
    expect(component).toBeTruthy();
    expect(component.blogs()).toEqual([]);
  });
});
