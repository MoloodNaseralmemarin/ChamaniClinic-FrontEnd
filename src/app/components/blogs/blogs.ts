import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BlogDto } from '../../models/api.models';
import { BlogData } from '../../services/blog-data';
import { resolveAssetUrl } from '../../utils/asset-url';
import { imageSrcset } from '../../utils/responsive-image';

@Component({
  selector: 'app-blogs',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './blogs.html',
  styleUrl: './blogs.scss',
})
export class Blogs implements OnInit {
  readonly blogs = signal<BlogDto[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  constructor(private readonly blogData: BlogData) {}

  resolveAssetUrl(value: string | null | undefined): string {
    return resolveAssetUrl(value);
  }

  srcset(value: string | null | undefined): string {
    return imageSrcset(value, 'webp');
  }

  ngOnInit(): void {
    this.loading.set(true);
    this.blogData.getPaged(1, 3).subscribe({
      next: result => { this.blogs.set(result.items ?? []); this.loading.set(false); },
      error: error => {
        console.error('خطا در دریافت مطالب:', error);
        this.errorMessage.set('دریافت مطالب در حال حاضر امکان‌پذیر نیست. لطفاً دوباره تلاش کنید.');
        this.loading.set(false);
      }
    });
  }

  slugify(value: string): string {
    return value.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  }
}
