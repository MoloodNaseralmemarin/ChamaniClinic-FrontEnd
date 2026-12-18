import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BlogDto } from '../../models/api.models';
import { PersianDigitsPipe } from '../../pipes/persian-digits.pipe';
import { resolveAssetUrl } from '../../utils/asset-url';
import { imageSrcset } from '../../utils/responsive-image';
import { slugify } from '../../utils/slug';

@Component({
  selector: 'app-blog-card',
  standalone: true,
  imports: [DatePipe, RouterLink, PersianDigitsPipe],
  templateUrl: './blog-card.html',
  styleUrl: './blog-card.scss',
})
export class BlogCard {
  readonly blog = input.required<BlogDto>();

  resolveAssetUrl(value: string | null | undefined): string {
    return resolveAssetUrl(value);
  }

  srcset(value: string | null | undefined): string {
    return imageSrcset(value, 'webp');
  }

  slugify(value: string): string {
    return slugify(value);
  }
}
