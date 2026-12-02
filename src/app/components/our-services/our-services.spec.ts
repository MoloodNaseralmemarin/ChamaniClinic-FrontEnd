import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ServiceData } from '../../services/service-data';
import { OurServices } from './our-services';

describe('OurServices', () => {
  let component: OurServices;
  let fixture: ComponentFixture<OurServices>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OurServices],
      providers: [{
        provide: ServiceData,
        useValue: { getServices: () => of([]) }
      }]
    }).compileComponents();

    fixture = TestBed.createComponent(OurServices);
    component = fixture.componentInstance;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).match(() => true).forEach(request => request.flush([]));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
