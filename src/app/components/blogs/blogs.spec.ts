import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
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
      providers: [{
        provide: BlogData,
        useValue: {
          getPaged: () => of({
            items: [],
            page: 1,
            pageSize: 6,
            totalCount: 0,
            totalPages: 0
          })
        }
      }]
    }).compileComponents();

    fixture = TestBed.createComponent(Blogs);
    component = fixture.componentInstance;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).match(() => true).forEach(request => request.flush([]));
    fixture.detectChanges();
  });

  it('should create and load the first page', () => {
    expect(component).toBeTruthy();
    expect(component.page()).toBe(1);
    expect(component.blogs()).toEqual([]);
  });
});
