import { provideZonelessChangeDetection } from '@angular/core';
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
      providers: [provideZonelessChangeDetection(), { provide: ServiceData, useValue: { getServices: () => of([]) } }]
    }).compileComponents();
    fixture = TestBed.createComponent(OurServices);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load the services list', () => {
    expect(component).toBeTruthy();
    expect(component.services()).toEqual([]);
  });
});
