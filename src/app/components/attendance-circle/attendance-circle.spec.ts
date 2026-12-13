import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AttendanceCircle } from './attendance-circle';
import { PersianDigitsPipe } from '../../pipes/persian-digits.pipe';

describe('AttendanceCircle', () => {
  let fixture: ComponentFixture<AttendanceCircle>;
  let component: AttendanceCircle;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttendanceCircle],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(AttendanceCircle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('starts in idle state', () => {
    expect(component.state).toBe('idle');
  });

  it('emits checkIn and moves to working on click', () => {
    spyOn(component.checkIn, 'emit');
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();
    expect(component.checkIn.emit).toHaveBeenCalled();
    expect(component.state).toBe('working');
  });

  it('starts in working when checkInAt is set', () => {
    const f = TestBed.createComponent(AttendanceCircle);
    f.componentRef.setInput('checkInAt', new Date());
    f.detectChanges();
    expect(f.componentInstance.state).toBe('working');
  });
});

describe('PersianDigitsPipe', () => {
  const pipe = new PersianDigitsPipe();

  it('converts ascii digits to persian', () => {
    expect(pipe.transform('0123456789')).toBe('۰۱۲۳۴۵۶۷۸۹');
  });

  it('handles numbers', () => {
    expect(pipe.transform(12)).toBe('۱۲');
  });
});
