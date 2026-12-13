import { Pipe, PipeTransform } from '@angular/core';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

@Pipe({
  name: 'persianDigits',
  standalone: true,
  pure: true,
})
export class PersianDigitsPipe implements PipeTransform {
  transform(value: string | number | null | undefined): string {
    if (value === null || value === undefined) {
      return '';
    }
    return String(value).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
  }
}
