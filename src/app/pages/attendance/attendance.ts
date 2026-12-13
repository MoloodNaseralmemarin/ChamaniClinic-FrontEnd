import { Component, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AttendanceCircle } from '../../components/attendance-circle/attendance-circle';

@Component({
  selector: 'app-attendance-page',
  standalone: true,
  imports: [AttendanceCircle],
  templateUrl: './attendance.html',
  styleUrl: './attendance.scss',
})
export class Attendance {
  protected readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  checkInAt: Date | null = null;

  onCheckIn(date: Date): void {
    this.checkInAt = date;
  }

  onCheckOut(): void {
    // Keep the last result visible until the page is refreshed or checkInAt resets.
  }
}
